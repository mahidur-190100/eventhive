# EventHive - Event & Ticket Booking Platform

EventHive is a scalable, modular backend platform designed for managing community events, ticket reservations with seat-count inventory, and role-based event organization. This project is built using Node.js, TypeScript, Express.js, and PostgreSQL, strictly following a feature-based modular and layered architecture (Route -> Controller -> Service -> DB).

## Deployment Link-

https://eventhive-lilac.vercel.app/


## Vedio Link-

https://drive.google.com/drive/folders/1KfIzJDbozPa1l1tR4hx5x-43EFohAbGh?usp=sharing



## Technology Stack
- Runtime: Node.js (v22.x / v24.x)
- Language: TypeScript (Strict mode enabled)
- Framework: Express.js (v5.x)
- Database: PostgreSQL (NeonDB) using native pg Pool driver
- Authentication: JSON Web Tokens (JWT) & bcrypt for password hashing
- Validation: Manual custom validation (Zod optional and omitted)

## Architecture & Folder Structure
The project follows a feature-based modular architecture to ensure scalability and clean separation of concerns.


src/
├── app.ts                  # Express app setup and global middleware
├── server.ts               # Server entry point and DB initialization
├── config/                 # Environment variables configuration
├── db/                     # PostgreSQL connection pool and table creation
├── middleware/             # Auth verification, Role authorization, and Error handler
├── utils/                  # Custom AppError class
└── modules/                # Feature modules
    ├── auth/               # Signup, Login, JWT generation
    ├── event/              # Event CRUD, Search, Seat adjustments
    └── booking/            # Ticket booking, Cancellation, Transaction logic
