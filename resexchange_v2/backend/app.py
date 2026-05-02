from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timedelta
import jwt
import os
from functools import wraps

app = Flask(__name__)
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'res_exchange_secret_key_9988')
# Use SQLite database
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///database.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)
CORS(app)

# --- Models ---
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(200), nullable=False)
    role = db.Column(db.String(20), nullable=False, default='user')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class LoginLog(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    role = db.Column(db.String(20), nullable=False)
    login_time = db.Column(db.DateTime, default=datetime.utcnow)
    
    user = db.relationship('User', backref=db.backref('logs', lazy=True))

# Decorator for JWT verification
def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({'error': 'Token is missing'}), 401
        try:
            if token.startswith('Bearer '):
                token = token.split(' ')[1]
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=["HS256"])
            current_user = User.query.get(data['user_id'])
            if not current_user:
                return jsonify({'error': 'User not found'}), 401
        except Exception as e:
            return jsonify({'error': 'Token is invalid or expired'}), 401
        return f(current_user, *args, **kwargs)
    return decorated

@app.route('/', methods=['GET'])
def index():
    return jsonify({
        'status': 'online',
        'message': 'ResExchange Backend Server is running successfully!',
        'database': 'SQLite connected'
    }), 200

# Auth Routes
@app.route('/api/auth/register', methods=['POST'])
def register():
    data = request.json
    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Email already registered'}), 400
    
    role = data.get('role', 'user')
    if role == 'admin':
        return jsonify({'error': 'Unauthorized role selection'}), 403

    new_user = User(
        name=data['name'],
        email=data['email'],
        password=generate_password_hash(data['password']),
        role=role
    )
    db.session.add(new_user)
    db.session.commit()
    return jsonify({'message': 'User registered successfully'}), 201

@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.json
    email = data.get('email')
    password = data.get('password')
    selected_role = data.get('role')

    user = User.query.filter_by(email=email).first()
    
    if not user:
        if selected_role == 'admin':
            return jsonify({'error': 'Cannot auto-register as Admin. Use admin@resexchange.com'}), 403
            
        # Auto-register for prototype convenience
        user = User(
            name=email.split('@')[0],
            email=email,
            password=generate_password_hash(password),
            role=selected_role
        )
        db.session.add(user)
        db.session.commit()
    elif not check_password_hash(user.password, password):
        return jsonify({'error': 'Invalid password for this account'}), 401
    
    if user.role != selected_role:
        return jsonify({'error': f'Access denied for role: {selected_role}'}), 403

    # Log the login
    log = LoginLog(user_id=user.id, role=user.role)
    db.session.add(log)
    db.session.commit()

    # Generate JWT
    token = jwt.encode({
        'user_id': user.id,
        'role': user.role,
        'exp': datetime.utcnow() + timedelta(hours=24)
    }, app.config['SECRET_KEY'], algorithm="HS256")

    return jsonify({
        'message': 'Login successful',
        'token': token,
        'user': {
            'id': user.id,
            'name': user.name,
            'email': user.email,
            'role': user.role
        }
    }), 200

# Admin Routes
@app.route('/api/admin/logs', methods=['GET'])
@token_required
def get_logs(current_user):
    if current_user.role != 'admin':
        return jsonify({'error': 'Unauthorized'}), 403
    
    logs = LoginLog.query.order_by(LoginLog.login_time.desc()).all()
    
    result = []
    for log in logs:
        result.append({
            'id': log.id,
            'user_name': log.user.name if log.user else 'Unknown',
            'role': log.role,
            'login_time': log.login_time.isoformat()
        })
    
    return jsonify(result), 200

@app.route('/api/admin/users', methods=['GET'])
@token_required
def get_users(current_user):
    if current_user.role != 'admin':
        return jsonify({'error': 'Unauthorized'}), 403
    
    users = User.query.all()
    return jsonify([{
        'id': u.id,
        'name': u.name,
        'email': u.email,
        'role': u.role
    } for u in users]), 200

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
        # Seed Admin if not exists
        if not User.query.filter_by(role='admin').first():
            admin = User(
                name='System Admin',
                email='admin@resexchange.com',
                password=generate_password_hash('admin123'),
                role='admin'
            )
            db.session.add(admin)
            db.session.commit()
            
    app.run(debug=True, port=5000)
