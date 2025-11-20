from fastapi import FastAPI, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel
from datetime import datetime, timedelta
from jose import JWTError, jwt
from passlib.context import CryptContext

SECRET_KEY = "CHANGE_THIS_SECRET_KEY"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

app = FastAPI(title="RMS Example API (Auth)")

# simple in-memory 'user db'
users_db = {
    "admin": {
        "username": "admin",
        "hashed_password": pwd_context.hash("secret123")
    }
}

class Token(BaseModel):
    access_token: str
    token_type: str

def verify_password(plain_password, hashed):
    return pwd_context.verify(plain_password, hashed)

def authenticate_user(username: str, password: str):
    user = users_db.get(username)
    if not user: return False
    if not verify_password(password, user["hashed_password"]): return False
    return user

def create_access_token(data: dict, expires_delta: timedelta | None = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

@app.post("/auth/token", response_model=Token)
async def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends()):
    user = authenticate_user(form_data.username, form_data.password)
    if not user:
        raise HTTPException(status_code=401, detail="Incorrect username or password")
    access_token = create_access_token({"sub": user["username"]}, timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    return {"access_token": access_token, "token_type": "bearer"}

# Allow JSON body login for the frontend (axios)
class LoginIn(BaseModel):
    username: str
    password: str

@app.post("/auth/token", tags=["auth"], include_in_schema=False)
async def login_json(data: LoginIn):
    user = authenticate_user(data.username, data.password)
    if not user:
        raise HTTPException(status_code=401, detail="Incorrect username or password")
    access_token = create_access_token({"sub": user["username"]}, timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    return {"access_token": access_token, "token_type": "bearer"}

# Dependency to get current user
from fastapi.security import OAuth2PasswordBearer
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/token")

def get_current_user(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(status_code=401, detail="Could not validate credentials")
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    user = users_db.get(username)
    if user is None:
        raise credentials_exception
    return user

@app.get("/hotels")
async def list_hotels(current_user: dict = Depends(get_current_user)):
    # sample data - in real deployment, proxy to the real backend db
    return [{"id": "h1", "name": "Quinta da Penha de França"}, {"id": "h2", "name": "Hotel Exemplo"}]

@app.get("/prices/latest")
async def latest_prices(current_user: dict = Depends(get_current_user)):
    return [{"hotel_id":"h1","hotel_name":"Quinta da Penha de França","date":"2025-11-20","channel":"booking","price":120}]

@app.get("/prices/history")
async def prices_history(hotel_id: str, current_user: dict = Depends(get_current_user)):
    return [
        {"date":"2025-11-18","source":"booking","price":110},
        {"date":"2025-11-19","source":"booking","price":115},
        {"date":"2025-11-20","source":"booking","price":120}
    ]
