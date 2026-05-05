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


###Flow of Gen QR

User → enters URL → Create button
        ↓
Frontend validates URL
        ↓
POST /api/qr
        ↓
Backend (lib/qr.js)
        ↓
Generate shortId
        ↓
Save in DB
        ↓
Return short link (/r/{id})
        ↓
Frontend generates QR from short link
        ↓
Show preview + download option





[
        import { useQRCode } from 'next-qrcode';

function App() {
  const { Image } = useQRCode();

  return (
    <Image
      text='https://rb.gy/auybdh'
      options={{
        errorCorrectionLevel: 'M',
        margin: 2,
        scale: 9,
        width: 198,
        color: {
          dark: '#131314',
          light: '#ffbb0e',
        },
      }}
    />
  );
}
]