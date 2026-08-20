from app.database import engine, Base
import app.models

print("⏳ Resetting database tables...")
Base.metadata.drop_all(bind=engine)
Base.metadata.create_all(bind=engine)
print("✅ All tables recreated with new columns successfully!")