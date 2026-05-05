#this is for dev , fornow 

##File Struture 
src/
├── app/
│   ├── login/
│   │   └── page.js
│   ├── signup/
│   │   └── page.js
│   ├── dashboard/
│   │   └── page.js
│   ├── create/
│   │   └── page.js
│   │
│   ├── r/
│   │   └── [id]/
│   │       └── route.js     # redirect logic
│   │
│   ├── api/
│   │   ├── qr/
│   │   │   ├── route.js      # POST (create), GET (list)
│   │   │   └── [id]/
│   │   │       └── route.js  # PUT (edit), DELETE
│   │   │
│   │   └── auth/
│   │       └── route.js
│   │
│   └── layout.js
│
├── components/
│   ├── QRForm.js
│   ├── QRCard.js
│   └── Navbar.js
│
├── lib/
│   ├── db.js        # MongoDB connection
│   ├── qr.js        # all QR logic
│   └── auth.js      # auth logic
│
├── models/
│   ├── User.js
│   └── QR.js
│
├── middleware.js