from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# ============== MODELS ==============

# Evento/Agenda
class EventCreate(BaseModel):
    title: str
    description: str
    date: str
    time: str
    location: Optional[str] = ""
    event_type: str = "geral"  # geral, jovens, culto

class Event(EventCreate):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Comunicado
class AnnouncementCreate(BaseModel):
    title: str
    content: str
    image_base64: Optional[str] = None
    is_important: bool = False

class Announcement(AnnouncementCreate):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Grupo de Jovens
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

# Conteúdo Multimédia
class MediaContentCreate(BaseModel):
    title: str
    description: str
    media_type: str  # video, audio, link
    url: str
    thumbnail_base64: Optional[str] = None

class MediaContent(MediaContentCreate):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Informações da Igreja
class ChurchInfoUpdate(BaseModel):
    name: str = "Super Igreja"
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

# ============== EVENTOS/AGENDA ==============

@api_router.get("/events", response_model=List[Event])
async def get_events():
    events = await db.events.find().sort("date", 1).to_list(100)
    return [Event(**event) for event in events]

@api_router.get("/events/{event_type}", response_model=List[Event])
async def get_events_by_type(event_type: str):
    events = await db.events.find({"event_type": event_type}).sort("date", 1).to_list(100)
    return [Event(**event) for event in events]

@api_router.post("/events", response_model=Event)
async def create_event(event: EventCreate):
    event_obj = Event(**event.dict())
    await db.events.insert_one(event_obj.dict())
    return event_obj

@api_router.delete("/events/{event_id}")
async def delete_event(event_id: str):
    result = await db.events.delete_one({"id": event_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Evento não encontrado")
    return {"message": "Evento eliminado com sucesso"}

# ============== COMUNICADOS ==============

@api_router.get("/announcements", response_model=List[Announcement])
async def get_announcements():
    announcements = await db.announcements.find().sort("created_at", -1).to_list(100)
    return [Announcement(**ann) for ann in announcements]

@api_router.get("/announcements/important", response_model=List[Announcement])
async def get_important_announcements():
    announcements = await db.announcements.find({"is_important": True}).sort("created_at", -1).to_list(10)
    return [Announcement(**ann) for ann in announcements]

@api_router.post("/announcements", response_model=Announcement)
async def create_announcement(announcement: AnnouncementCreate):
    ann_obj = Announcement(**announcement.dict())
    await db.announcements.insert_one(ann_obj.dict())
    return ann_obj

@api_router.delete("/announcements/{announcement_id}")
async def delete_announcement(announcement_id: str):
    result = await db.announcements.delete_one({"id": announcement_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Comunicado não encontrado")
    return {"message": "Comunicado eliminado com sucesso"}

# ============== GRUPOS DE JOVENS ==============

@api_router.get("/youth-groups", response_model=List[YouthGroup])
async def get_youth_groups():
    groups = await db.youth_groups.find().to_list(100)
    return [YouthGroup(**group) for group in groups]

@api_router.post("/youth-groups", response_model=YouthGroup)
async def create_youth_group(group: YouthGroupCreate):
    group_obj = YouthGroup(**group.dict())
    await db.youth_groups.insert_one(group_obj.dict())
    return group_obj

@api_router.delete("/youth-groups/{group_id}")
async def delete_youth_group(group_id: str):
    result = await db.youth_groups.delete_one({"id": group_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Grupo não encontrado")
    return {"message": "Grupo eliminado com sucesso"}

# ============== CONTEÚDO MULTIMÉDIA ==============

@api_router.get("/media", response_model=List[MediaContent])
async def get_media_content():
    media = await db.media_content.find().sort("created_at", -1).to_list(100)
    return [MediaContent(**m) for m in media]

@api_router.post("/media", response_model=MediaContent)
async def create_media_content(media: MediaContentCreate):
    media_obj = MediaContent(**media.dict())
    await db.media_content.insert_one(media_obj.dict())
    return media_obj

@api_router.delete("/media/{media_id}")
async def delete_media_content(media_id: str):
    result = await db.media_content.delete_one({"id": media_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Conteúdo não encontrado")
    return {"message": "Conteúdo eliminado com sucesso"}

# ============== INFORMAÇÕES DA IGREJA ==============

@api_router.get("/church-info", response_model=ChurchInfo)
async def get_church_info():
    info = await db.church_info.find_one({"id": "church_info"})
    if not info:
        # Criar informações padrão
        default_info = ChurchInfo()
        await db.church_info.insert_one(default_info.dict())
        return default_info
    return ChurchInfo(**info)

@api_router.put("/church-info", response_model=ChurchInfo)
async def update_church_info(info: ChurchInfoUpdate):
    info_obj = ChurchInfo(**info.dict())
    await db.church_info.replace_one(
        {"id": "church_info"},
        info_obj.dict(),
        upsert=True
    )
    return info_obj

# ============== SEED DATA ==============

@api_router.post("/seed")
async def seed_data():
    """Popula o banco de dados com dados de exemplo"""
    
    # Limpar dados existentes
    await db.events.delete_many({})
    await db.announcements.delete_many({})
    await db.youth_groups.delete_many({})
    await db.media_content.delete_many({})
    
    # Eventos
    events = [
        Event(title="Culto de Domingo", description="Culto principal da semana", date="2025-07-13", time="10:00", location="Templo Principal", event_type="culto"),
        Event(title="Culto de Quarta", description="Estudo bíblico semanal", date="2025-07-16", time="19:30", location="Templo Principal", event_type="culto"),
        Event(title="Encontro de Jovens", description="Louvor e comunhão para jovens", date="2025-07-18", time="20:00", location="Salão Social", event_type="jovens"),
        Event(title="Retiro Espiritual", description="Retiro anual da igreja", date="2025-08-15", time="08:00", location="Centro de Retiros", event_type="geral"),
        Event(title="Acampamento Jovens", description="Acampamento de verão para jovens", date="2025-08-22", time="14:00", location="Parque Natural", event_type="jovens"),
    ]
    for event in events:
        await db.events.insert_one(event.dict())
    
    # Comunicados
    announcements = [
        Announcement(title="Bem-vindos!", content="Bem-vindos ao nosso novo app! Aqui você encontrará todas as informações sobre nossa igreja.", is_important=True),
        Announcement(title="Inscrições Abertas", content="As inscrições para o retiro espiritual estão abertas. Garanta já a sua vaga!", is_important=True),
        Announcement(title="Campanha de Doações", content="Estamos a recolher doações de alimentos para famílias necessitadas. Traga a sua contribuição no domingo."),
        Announcement(title="Novo Horário", content="A partir da próxima semana, o culto de quarta-feira passará a ser às 20:00."),
    ]
    for ann in announcements:
        await db.announcements.insert_one(ann.dict())
    
    # Grupos de Jovens
    groups = [
        YouthGroup(name="Célula Fé", description="Grupo de estudo bíblico para jovens adultos", leader="Pastor João", meeting_day="Sexta-feira", meeting_time="20:00", location="Casa do Líder"),
        YouthGroup(name="Célula Esperança", description="Grupo focado em louvor e adoração", leader="Maria Silva", meeting_day="Sábado", meeting_time="19:00", location="Salão da Igreja"),
        YouthGroup(name="Célula Amor", description="Grupo de evangelismo e serviço comunitário", leader="Pedro Santos", meeting_day="Quinta-feira", meeting_time="19:30", location="Centro Comunitário"),
    ]
    for group in groups:
        await db.youth_groups.insert_one(group.dict())
    
    # Conteúdo Multimédia
    media = [
        MediaContent(title="Sermão: A Fé que Move Montanhas", description="Mensagem do Pastor sobre fé", media_type="video", url="https://youtube.com/watch?v=example1"),
        MediaContent(title="Louvor: Grande é o Senhor", description="Música de louvor do último domingo", media_type="audio", url="https://spotify.com/track/example"),
        MediaContent(title="Live de Oração", description="Transmissão ao vivo das orações", media_type="link", url="https://youtube.com/live/example"),
    ]
    for m in media:
        await db.media_content.insert_one(m.dict())
    
    # Informações da Igreja
    church_info = ChurchInfo(
        name="Super Igreja",
        address="Rua da Esperança, 123 - Lisboa, Portugal",
        phone="+351 912 345 678",
        email="contato@superigreja.pt",
        website="https://superigreja.pt",
        instagram="@superigreja",
        facebook="SuperIgreja",
        youtube="SuperIgrejaTV",
        about="Somos uma comunidade de fé dedicada a servir a Deus e ao próximo. Nossa missão é espalhar o amor de Cristo e ajudar as pessoas a crescerem espiritualmente.",
        latitude=38.7223,
        longitude=-9.1393
    )
    await db.church_info.replace_one({"id": "church_info"}, church_info.dict(), upsert=True)
    
    return {"message": "Dados de exemplo criados com sucesso!"}

# Root endpoint
@api_router.get("/")
async def root():
    return {"message": "API Igreja App - Bem-vindo!"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
