from fastapi import FastAPI, APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timedelta
import hashlib
import secrets

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")
security = HTTPBearer(auto_error=False)

# ============== AUTH MODELS ==============

class UserCreate(BaseModel):
    email: str
    password: str
    name: str

class UserLogin(BaseModel):
    email: str
    password: str

class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    name: str
    password_hash: str
    is_admin: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    is_admin: bool

class TokenResponse(BaseModel):
    token: str
    user: UserResponse

class Session(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    token: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    expires_at: datetime

# ============== CONTENT MODELS ==============

class EventCreate(BaseModel):
    title: str
    description: str
    date: str
    time: str
    location: Optional[str] = ""
    event_type: str = "geral"

class Event(EventCreate):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=datetime.utcnow)

class AnnouncementCreate(BaseModel):
    title: str
    content: str
    image_base64: Optional[str] = None
    is_important: bool = False

class Announcement(AnnouncementCreate):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=datetime.utcnow)

class YouthGroupCreate(BaseModel):
    name: str
    description: str
    leader: str
    meeting_day: str
    meeting_time: str
    location: str

class YouthGroup(YouthGroupCreate):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=datetime.utcnow)

class MediaContentCreate(BaseModel):
    title: str
    description: str
    media_type: str
    url: str
    thumbnail_base64: Optional[str] = None

class MediaContent(MediaContentCreate):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=datetime.utcnow)

class ChurchInfoUpdate(BaseModel):
    name: str = "Assembleia de Deus de Algés"
    address: str = ""
    phone: str = ""
    email: str = ""
    website: str = ""
    instagram: str = ""
    facebook: str = ""
    youtube: str = ""
    about: str = ""
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class ChurchInfo(ChurchInfoUpdate):
    id: str = "church_info"
    updated_at: datetime = Field(default_factory=datetime.utcnow)

# Super Igreja (Children)
class ChildActivityCreate(BaseModel):
    title: str
    description: str
    date: str
    time: str
    location: Optional[str] = ""
    activity_type: str = "atividade"  # atividade, noticia

class ChildActivity(ChildActivityCreate):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=datetime.utcnow)

# ============== AUTH HELPERS ==============

def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

def generate_token() -> str:
    return secrets.token_urlsafe(32)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> Optional[User]:
    if not credentials:
        return None
    token = credentials.credentials
    session = await db.sessions.find_one({"token": token, "expires_at": {"$gt": datetime.utcnow()}})
    if not session:
        return None
    user = await db.users.find_one({"id": session["user_id"]}, {"_id": 0})
    if not user:
        return None
    return User(**user)

async def require_auth(credentials: HTTPAuthorizationCredentials = Depends(security)) -> User:
    user = await get_current_user(credentials)
    if not user:
        raise HTTPException(status_code=401, detail="Não autenticado")
    return user

async def require_admin(credentials: HTTPAuthorizationCredentials = Depends(security)) -> User:
    user = await require_auth(credentials)
    if not user.is_admin:
        raise HTTPException(status_code=403, detail="Acesso restrito a administradores")
    return user

# ============== AUTH ENDPOINTS ==============

@api_router.post("/auth/register", response_model=TokenResponse)
async def register(user_data: UserCreate):
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email já registado")
    user_count = await db.users.count_documents({})
    is_admin = user_count == 0
    user = User(email=user_data.email, name=user_data.name, password_hash=hash_password(user_data.password), is_admin=is_admin)
    await db.users.insert_one(user.dict())
    token = generate_token()
    session = Session(user_id=user.id, token=token, expires_at=datetime.utcnow() + timedelta(days=30))
    await db.sessions.insert_one(session.dict())
    return TokenResponse(token=token, user=UserResponse(id=user.id, email=user.email, name=user.name, is_admin=user.is_admin))

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email, "password_hash": hash_password(credentials.password)}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="Email ou senha incorretos")
    user_obj = User(**user)
    token = generate_token()
    session = Session(user_id=user_obj.id, token=token, expires_at=datetime.utcnow() + timedelta(days=30))
    await db.sessions.insert_one(session.dict())
    return TokenResponse(token=token, user=UserResponse(id=user_obj.id, email=user_obj.email, name=user_obj.name, is_admin=user_obj.is_admin))

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(user: User = Depends(require_auth)):
    return UserResponse(id=user.id, email=user.email, name=user.name, is_admin=user.is_admin)

@api_router.post("/auth/logout")
async def logout(credentials: HTTPAuthorizationCredentials = Depends(security)):
    if credentials:
        await db.sessions.delete_one({"token": credentials.credentials})
    return {"message": "Logout realizado"}

# ============== USER MANAGEMENT (Admin) ==============

@api_router.get("/users", response_model=List[UserResponse])
async def get_all_users(user: User = Depends(require_admin)):
    users = await db.users.find({}, {"_id": 0, "password_hash": 0}).to_list(200)
    return [UserResponse(id=u["id"], email=u["email"], name=u["name"], is_admin=u.get("is_admin", False)) for u in users]

@api_router.put("/users/{user_id}/make-admin")
async def make_admin(user_id: str, admin: User = Depends(require_admin)):
    result = await db.users.update_one({"id": user_id}, {"$set": {"is_admin": True}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Utilizador não encontrado")
    return {"message": "Utilizador promovido a administrador"}

@api_router.put("/users/{user_id}/remove-admin")
async def remove_admin(user_id: str, admin: User = Depends(require_admin)):
    if user_id == admin.id:
        raise HTTPException(status_code=400, detail="Não pode remover a si próprio")
    result = await db.users.update_one({"id": user_id}, {"$set": {"is_admin": False}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Utilizador não encontrado")
    return {"message": "Administrador removido"}

@api_router.delete("/users/{user_id}")
async def delete_user(user_id: str, admin: User = Depends(require_admin)):
    if user_id == admin.id:
        raise HTTPException(status_code=400, detail="Não pode eliminar a si próprio")
    result = await db.users.delete_one({"id": user_id})
    await db.sessions.delete_many({"user_id": user_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Utilizador não encontrado")
    return {"message": "Utilizador eliminado"}

@api_router.delete("/auth/delete-account")
async def delete_own_account(user: User = Depends(require_auth)):
    await db.users.delete_one({"id": user.id})
    await db.sessions.delete_many({"user_id": user.id})
    return {"message": "Conta eliminada com sucesso"}

# ============== EVENTOS ==============

@api_router.get("/events", response_model=List[Event])
async def get_events():
    events = await db.events.find().sort("date", 1).to_list(100)
    return [Event(**e) for e in events]

@api_router.get("/events/{event_type}", response_model=List[Event])
async def get_events_by_type(event_type: str):
    events = await db.events.find({"event_type": event_type}).sort("date", 1).to_list(100)
    return [Event(**e) for e in events]

@api_router.post("/events", response_model=Event)
async def create_event(event: EventCreate, user: User = Depends(require_admin)):
    obj = Event(**event.dict())
    await db.events.insert_one(obj.dict())
    return obj

@api_router.delete("/events/{event_id}")
async def delete_event(event_id: str, user: User = Depends(require_admin)):
    result = await db.events.delete_one({"id": event_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Não encontrado")
    return {"message": "Eliminado"}

# ============== COMUNICADOS ==============

@api_router.get("/announcements", response_model=List[Announcement])
async def get_announcements():
    items = await db.announcements.find().sort("created_at", -1).to_list(100)
    return [Announcement(**i) for i in items]

@api_router.get("/announcements/important", response_model=List[Announcement])
async def get_important_announcements():
    items = await db.announcements.find({"is_important": True}).sort("created_at", -1).to_list(10)
    return [Announcement(**i) for i in items]

@api_router.post("/announcements", response_model=Announcement)
async def create_announcement(data: AnnouncementCreate, user: User = Depends(require_admin)):
    obj = Announcement(**data.dict())
    await db.announcements.insert_one(obj.dict())
    return obj

@api_router.delete("/announcements/{ann_id}")
async def delete_announcement(ann_id: str, user: User = Depends(require_admin)):
    result = await db.announcements.delete_one({"id": ann_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Não encontrado")
    return {"message": "Eliminado"}

# ============== GRUPOS JOVENS ==============

@api_router.get("/youth-groups", response_model=List[YouthGroup])
async def get_youth_groups():
    items = await db.youth_groups.find().to_list(100)
    return [YouthGroup(**i) for i in items]

@api_router.post("/youth-groups", response_model=YouthGroup)
async def create_youth_group(data: YouthGroupCreate, user: User = Depends(require_admin)):
    obj = YouthGroup(**data.dict())
    await db.youth_groups.insert_one(obj.dict())
    return obj

@api_router.delete("/youth-groups/{gid}")
async def delete_youth_group(gid: str, user: User = Depends(require_admin)):
    result = await db.youth_groups.delete_one({"id": gid})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Não encontrado")
    return {"message": "Eliminado"}

# ============== SUPER IGREJA (Crianças) ==============

@api_router.get("/children-activities", response_model=List[ChildActivity])
async def get_children_activities():
    items = await db.children_activities.find().sort("date", 1).to_list(100)
    return [ChildActivity(**i) for i in items]

@api_router.post("/children-activities", response_model=ChildActivity)
async def create_child_activity(data: ChildActivityCreate, user: User = Depends(require_admin)):
    obj = ChildActivity(**data.dict())
    await db.children_activities.insert_one(obj.dict())
    return obj

@api_router.delete("/children-activities/{aid}")
async def delete_child_activity(aid: str, user: User = Depends(require_admin)):
    result = await db.children_activities.delete_one({"id": aid})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Não encontrado")
    return {"message": "Eliminado"}

# ============== MÉDIA ==============

@api_router.get("/media", response_model=List[MediaContent])
async def get_media():
    items = await db.media_content.find().sort("created_at", -1).to_list(100)
    return [MediaContent(**i) for i in items]

@api_router.post("/media", response_model=MediaContent)
async def create_media(data: MediaContentCreate, user: User = Depends(require_admin)):
    obj = MediaContent(**data.dict())
    await db.media_content.insert_one(obj.dict())
    return obj

@api_router.delete("/media/{mid}")
async def delete_media(mid: str, user: User = Depends(require_admin)):
    result = await db.media_content.delete_one({"id": mid})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Não encontrado")
    return {"message": "Eliminado"}

# ============== IGREJA INFO ==============

@api_router.get("/church-info", response_model=ChurchInfo)
async def get_church_info():
    info = await db.church_info.find_one({"id": "church_info"})
    if not info:
        default = ChurchInfo()
        await db.church_info.insert_one(default.dict())
        return default
    return ChurchInfo(**info)

@api_router.put("/church-info", response_model=ChurchInfo)
async def update_church_info(data: ChurchInfoUpdate, user: User = Depends(require_admin)):
    obj = ChurchInfo(**data.dict())
    await db.church_info.replace_one({"id": "church_info"}, obj.dict(), upsert=True)
    return obj

# ============== SEED ==============

@api_router.post("/seed")
async def seed_data():
    await db.events.delete_many({})
    await db.announcements.delete_many({})
    await db.youth_groups.delete_many({})
    await db.media_content.delete_many({})
    await db.children_activities.delete_many({})

    events = [
        Event(title="Culto de Domingo", description="Culto principal da semana", date="2025-07-13", time="10:00", location="Templo Principal", event_type="culto"),
        Event(title="Culto de Quarta", description="Estudo bíblico semanal", date="2025-07-16", time="19:30", location="Templo Principal", event_type="culto"),
        Event(title="Encontro de Jovens", description="Louvor e comunhão para jovens", date="2025-07-18", time="20:00", location="Salão Social", event_type="jovens"),
        Event(title="Retiro Espiritual", description="Retiro anual da igreja", date="2025-08-15", time="08:00", location="Centro de Retiros", event_type="geral"),
        Event(title="Acampamento Jovens", description="Acampamento de verão para jovens", date="2025-08-22", time="14:00", location="Parque Natural", event_type="jovens"),
    ]
    for e in events:
        await db.events.insert_one(e.dict())

    announcements = [
        Announcement(title="Bem-vindos!", content="Bem-vindos ao app da Assembleia de Deus de Algés!", is_important=True),
        Announcement(title="Inscrições Abertas", content="As inscrições para o retiro espiritual estão abertas. Garanta já a sua vaga!", is_important=True),
        Announcement(title="Campanha de Doações", content="Estamos a recolher doações de alimentos para famílias necessitadas."),
        Announcement(title="Novo Horário", content="A partir da próxima semana, o culto de quarta-feira passará a ser às 20:00."),
    ]
    for a in announcements:
        await db.announcements.insert_one(a.dict())

    groups = [
        YouthGroup(name="Célula Fé", description="Grupo de estudo bíblico para jovens", leader="Pastor João", meeting_day="Sexta-feira", meeting_time="20:00", location="Casa do Líder"),
        YouthGroup(name="Célula Esperança", description="Grupo de louvor e adoração", leader="Maria Silva", meeting_day="Sábado", meeting_time="19:00", location="Salão da Igreja"),
        YouthGroup(name="Célula Amor", description="Grupo de evangelismo", leader="Pedro Santos", meeting_day="Quinta-feira", meeting_time="19:30", location="Centro Comunitário"),
    ]
    for g in groups:
        await db.youth_groups.insert_one(g.dict())

    children = [
        ChildActivity(title="Escola Dominical", description="Aulas bíblicas para crianças", date="2025-07-13", time="10:00", location="Sala das Crianças", activity_type="atividade"),
        ChildActivity(title="Acampamento Infantil", description="Acampamento de verão para crianças", date="2025-08-10", time="09:00", location="Parque Natural", activity_type="atividade"),
        ChildActivity(title="Festa das Crianças", description="Dia especial de brincadeiras e louvor para os pequenos", date="2025-09-01", time="15:00", location="Salão Social", activity_type="atividade"),
        ChildActivity(title="Novas Salas para Crianças", description="Reformámos as salas da escola dominical com novos materiais e decoração!", date="2025-07-01", time="", location="", activity_type="noticia"),
    ]
    for c in children:
        await db.children_activities.insert_one(c.dict())

    media = [
        MediaContent(title="Sermão: A Fé que Move Montanhas", description="Mensagem do Pastor", media_type="video", url="https://youtube.com/watch?v=example1"),
        MediaContent(title="Louvor: Grande é o Senhor", description="Música do último domingo", media_type="audio", url="https://spotify.com/track/example"),
        MediaContent(title="Live de Oração", description="Transmissão ao vivo das orações", media_type="link", url="https://youtube.com/live/example"),
    ]
    for m in media:
        await db.media_content.insert_one(m.dict())

    church = ChurchInfo(
        name="Assembleia de Deus de Algés",
        address="Algés, Lisboa, Portugal",
        phone="+351 912 345 678",
        email="contato@adalges.pt",
        website="https://adalges.pt",
        instagram="@adalges",
        facebook="AssembleiaDeDeusAlges",
        youtube="ADAlgesTV",
        about="Somos a Assembleia de Deus de Algés, uma comunidade de fé dedicada a servir a Deus e ao próximo.",
        latitude=38.7037,
        longitude=-9.2304
    )
    await db.church_info.replace_one({"id": "church_info"}, church.dict(), upsert=True)
    return {"message": "Dados criados com sucesso!"}

@api_router.get("/")
async def root():
    return {"message": "API Assembleia de Deus de Algés"}

app.include_router(api_router)
app.add_middleware(CORSMiddleware, allow_credentials=True, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
