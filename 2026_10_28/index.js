const express = require('express');
const path = require('path');
const mysql = require('mysql2/promise');

const app = express();
const PORT = 3000;

const db = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'zielony_sad',
    charset: 'utf8mb4',
    connectionLimit: 10
});

const MAKS_DLUGOSC = { imie: 100, nazwisko: 100, email: 255, wiadomosc: 5000 };

function wyslijStronke(plik){
    return (req, res) => {
        res.sendFile(path.join(__dirname, 'views', plik));
    };
}

function sprawdzDane(body = {}){
    const dane = {};
    for (const [pole, maks] of Object.entries(MAKS_DLUGOSC)) {
        const wartosc = body[pole];
        if (typeof wartosc !== 'string') return null;

        const przyciete = wartosc.trim();
        if (przyciete === '' || przyciete.length > maks) return null;

        dane[pole] = przyciete;
    }
    return dane;
}

async function odbierzForma(req, res){
    const dane = sprawdzDane(req.body);
    if (!dane) {
        return res.status(400).send('Nieprawidłowe dane formularza.');
    }

    await db.execute(
        'INSERT INTO messages (imie, nazwisko, email, wiadomosc) VALUES (?, ?, ?, ?)',
        [dane.imie, dane.nazwisko, dane.email, dane.wiadomosc]
    );

    res.redirect('/');
}

async function pobierzWiadomosci(req, res){
    const [wiersze] = await db.execute('SELECT * FROM messages ORDER BY id');
    res.json(wiersze);
}

async function pobierzWiadomosc(req, res){
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
        return res.status(404).json({ error: 'Nie znaleziono wiadomości.' });
    }

    const [wiersze] = await db.execute('SELECT * FROM messages WHERE id = ?', [id]);
    if (wiersze.length === 0) {
        return res.status(404).json({ error: 'Nie znaleziono wiadomości.' });
    }

    res.json(wiersze[0]);
}

app.use('/static', express.static(path.join(__dirname, 'static')));
app.use(express.urlencoded({ extended: true }));

app.get('/', wyslijStronke('index.html'));
app.get('/o-nas', wyslijStronke('o-nas.html'));
app.get('/oferta', wyslijStronke('oferta.html'));
app.get('/kontakt', wyslijStronke('kontakt.html'));
app.post('/kontakt', odbierzForma);

app.get('/api/contact-messages', pobierzWiadomosci);
app.get('/api/contact-messages/:id', pobierzWiadomosc);

app.use((err, req, res, next) => {
    console.error(err);
    if (req.path.startsWith('/api/')) {
        return res.status(500).json({ error: 'Błąd serwera.' });
    }
    res.status(500).send('Błąd serwera.');
});

app.listen(PORT, () => {
    console.log(`Adres: http://localhost:${PORT}`);
});
