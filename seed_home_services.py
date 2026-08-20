import os
import sys
from dotenv import load_dotenv

load_dotenv()

from app.database import engine, SessionLocal, Base
from app.models import Category, ChatbotKnowledge, Admin
from app.security import hash_password

def seed_home_services():
    db = SessionLocal()
    try:
        print("Ensuring database tables exist...")
        Base.metadata.create_all(bind=engine)

        # 1. Seed / Ensure Admin
        admin = db.query(Admin).filter(Admin.email == "admin@chatbot.com").first()
        if not admin:
            admin = Admin(
                name="Super Admin",
                email="admin@chatbot.com",
                password_hash=hash_password("admin123"),
                role="admin"
            )
            db.add(admin)
            db.commit()
            print("Default Admin created: admin@chatbot.com / admin123")

        # 2. Define Categories
        categories_data = [
            {"name": "Greetings & General", "description": "Common greetings, bot info, and courtesies"},
            {"name": "AC & Appliance Repair", "description": "AC servicing, refrigerators, washing machines"},
            {"name": "Plumbing Services", "description": "Pipe leaks, taps, water tanks, drainage"},
            {"name": "Electrical Services", "description": "Wiring, switches, fans, lights, inverter setup"},
            {"name": "Cleaning & Pest Control", "description": "Deep home cleaning, sofa cleaning, pest treatments"},
            {"name": "Painting & Carpentry", "description": "Interior painting, furniture repair, woodwork"},
            {"name": "Booking & Pricing", "description": "How to book, rate cards, payments, warranties"},
            {"name": "Support & Timings", "description": "Working hours, emergency help, contact details"},
        ]

        cat_map = {}
        for cat in categories_data:
            existing = db.query(Category).filter(Category.name == cat["name"]).first()
            if not existing:
                existing = Category(name=cat["name"], description=cat["description"])
                db.add(existing)
                db.commit()
                db.refresh(existing)
            cat_map[cat["name"]] = existing.id

        print(f"Categories ready: {len(cat_map)} categories.")

        # 3. Define Rich Home Service FAQs
        faq_data = [
            # --- Greetings & General ---
            {
                "cat": "Greetings & General",
                "question": "Hi",
                "answer": "Hello! Welcome to HomeCare Services. How can we assist you with your home maintenance and repair needs today?"
            },
            {
                "cat": "Greetings & General",
                "question": "Hello",
                "answer": "Hi there! Welcome to HomeCare Customer Support. What service can we help you with today?"
            },
            {
                "cat": "Greetings & General",
                "question": "Hey",
                "answer": "Hey! How can I help you today? You can ask about AC repair, plumbing, electrical, cleaning, or pricing."
            },
            {
                "cat": "Greetings & General",
                "question": "Good morning",
                "answer": "Good morning! Welcome to HomeCare Services. How can we make your home maintenance easier today?"
            },
            {
                "cat": "Greetings & General",
                "question": "Good evening",
                "answer": "Good evening! Welcome to HomeCare Services. How may I assist you with your home repairs?"
            },
            {
                "cat": "Greetings & General",
                "question": "How are you?",
                "answer": "I'm doing great, thank you for asking! How can I assist you with your home services today?"
            },
            {
                "cat": "Greetings & General",
                "question": "Who are you?",
                "answer": "I am your HomeCare AI Assistant. I can help you with service inquiries, technician bookings, rate cards, and customer support."
            },
            {
                "cat": "Greetings & General",
                "question": "Thank you",
                "answer": "You're very welcome! If you need any more help with your home maintenance, feel free to ask anytime. Have a great day!"
            },
            {
                "cat": "Greetings & General",
                "question": "Bye",
                "answer": "Goodbye! Thank you for choosing HomeCare Services. Have a wonderful day ahead!"
            },

            # --- AC & Appliance Repair ---
            {
                "cat": "AC & Appliance Repair",
                "question": "What AC services do you provide?",
                "answer": "We provide Split & Window AC deep jet servicing, cooling coil cleaning, gas refilling, compressor repair, and AC installation/uninstallation."
            },
            {
                "cat": "AC & Appliance Repair",
                "question": "What is the AC service price?",
                "answer": "Basic AC foam jet servicing starts at ₹499. Deep power jet servicing is ₹899, and full AC gas refilling starts from ₹1,999."
            },
            {
                "cat": "AC & Appliance Repair",
                "question": "Do you repair refrigerators and washing machines?",
                "answer": "Yes! We repair all single door, double door refrigerators, and automatic washing machines (LG, Samsung, Whirlpool, IFB, Bosch, etc.) with a 30-day service warranty."
            },

            # --- Plumbing Services ---
            {
                "cat": "Plumbing Services",
                "question": "What plumbing services do you offer?",
                "answer": "We offer tap and shower repair, pipe leakage fixing, clogged drain clearance, water heater/geyser installation, and overhead water tank cleaning."
            },
            {
                "cat": "Plumbing Services",
                "question": "How much is the plumber visiting charge?",
                "answer": "Our plumber inspection fee is ₹199. If you proceed with the repair work, this fee is adjusted in the final service invoice."
            },

            # --- Electrical Services ---
            {
                "cat": "Electrical Services",
                "question": "What electrical services do you offer?",
                "answer": "We handle switchboard repairs, ceiling fan installations, fancy light/chandelier fittings, MCB trips, complete house rewiring, and inverter/UPS setup."
            },
            {
                "cat": "Electrical Services",
                "question": "What is the electrician inspection charge?",
                "answer": "The electrician visiting & diagnosis charge is ₹199. Final charges depend on the parts and labor required after inspection."
            },

            # --- Cleaning & Pest Control ---
            {
                "cat": "Cleaning & Pest Control",
                "question": "Do you provide full home deep cleaning?",
                "answer": "Yes! We offer 1 BHK, 2 BHK, 3 BHK, and Villa deep cleaning including kitchen degreasing, bathroom descaling, floor scrubbing, and balcony sanitization."
            },
            {
                "cat": "Cleaning & Pest Control",
                "question": "What pest control treatments do you provide?",
                "answer": "We provide odorless herbal pest control for cockroaches, termites, bed bugs, ants, and rodent control with a 6-month protection warranty."
            },
            {
                "cat": "Cleaning & Pest Control",
                "question": "Do you offer sofa and mattress cleaning?",
                "answer": "Yes, we provide shampooing and deep vacuum extraction for fabric sofas, leather couches, mattresses, and carpets starting at ₹399."
            },

            # --- Painting & Carpentry ---
            {
                "cat": "Painting & Carpentry",
                "question": "Do you provide home painting services?",
                "answer": "Yes, we offer interior painting, exterior weatherproof painting, waterproofing, wall putty, and designer texture painting with free color consultation."
            },
            {
                "cat": "Painting & Carpentry",
                "question": "What carpentry services do you have?",
                "answer": "Our expert carpenters handle door lock repair, hinge replacement, modular kitchen cabinet fixes, custom furniture assembly, and wooden polish."
            },

            # --- Booking, Pricing & Payments ---
            {
                "cat": "Booking & Pricing",
                "question": "How can I book a service technician?",
                "answer": "You can book directly by calling our helpline +91-9876543210, or through our website booking portal. A certified technician will visit within 60 minutes."
            },
            {
                "cat": "Booking & Pricing",
                "question": "What payment methods do you accept?",
                "answer": "We accept UPI (Google Pay, PhonePe, Paytm), Cash on Delivery, Credit/Debit Cards, and Net Banking after the service is satisfactorily completed."
            },
            {
                "cat": "Booking & Pricing",
                "question": "Do you offer a service warranty?",
                "answer": "Yes! We offer a 30-day post-service warranty on all repair works and up to 6 months warranty on spare parts replaced by our technicians."
            },
            {
                "cat": "Booking & Pricing",
                "question": "What is your cancellation policy?",
                "answer": "Cancellation is 100% free up to 1 hour prior to the scheduled technician arrival time."
            },

            # --- Support, Working Hours & Locations ---
            {
                "cat": "Support & Timings",
                "question": "What are your working hours?",
                "answer": "Our service technicians operate 7 days a week from 8:00 AM to 9:00 PM. Emergency plumbing and electrical support is available 24/7."
            },
            {
                "cat": "Support & Timings",
                "question": "How can I contact customer support?",
                "answer": "You can reach our support helpline at +91-9876543210 or email us at support@homecareservices.com. We respond within minutes!"
            },
            {
                "cat": "Support & Timings",
                "question": "Which locations and cities do you serve?",
                "answer": "We provide doorstep home services across all major metro cities, prime localities, and suburban areas."
            },
        ]

        # Insert FAQs if not existing
        inserted = 0
        for faq in faq_data:
            existing = db.query(ChatbotKnowledge).filter(ChatbotKnowledge.question == faq["question"]).first()
            if not existing:
                new_faq = ChatbotKnowledge(
                    question=faq["question"],
                    answer=faq["answer"],
                    category_id=cat_map.get(faq["cat"]),
                    status="active"
                )
                db.add(new_faq)
                inserted += 1
            else:
                existing.answer = faq["answer"]
                existing.category_id = cat_map.get(faq["cat"])
                existing.status = "active"

        db.commit()
        print(f"Successfully seeded {len(faq_data)} comprehensive Home Service FAQs ({inserted} newly inserted)!")

    except Exception as e:
        print(f"Error seeding database: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_home_services()
