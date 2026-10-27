const express = require('express');
const fs = require('fs');
const path = require('path');
const mime = require('mime-types');

const app = express();
const PORT = 3000;
const ASSETS_DIR = path.join(__dirname, 'assets');

function homePage(req, res){
    res.type('text/plain; charset=utf-8').send('Strona główna');
}

function appInfo(req, res){
    res.json({
        nazwa: 'Aplikacja Express.js',
        wersja: '1.0.0',
        status: 'Działa poprawnie',
        technologie: ['JavaScript', 'Node.js', 'Express.js'],
    });
}

function htmlFromCode(req, res){
    const html = `
        <!DOCTYPE html>
        <html lang="pl">
        <head>
            <meta charset="UTF-8">
            <title>Generowany HTML</title>
        </head>
        <body>
            <h1>Witaj!</h1>
            <p>Ten kod HTML został wygenerowany bezpośrednio w zmiennej (wewnątrz kodu Node.js).</p>
        </body>
        </html>
    `;
    res.send(html);
}

function htmlFromFile(req, res){
    const filePath = path.join(__dirname, 'strona.html');

    res.sendFile(filePath, (err) => {
        if (err && !res.headersSent){
            console.error('Nie udało się wczytać pliku:', err.message);
            res.status(500).type('text/plain; charset=utf-8').send('Błąd serwera: Nie można załadować pliku.');
        }
    });
}

function getParams(req, res){
    const timestamp = Date.now();
    const params = req.query;

    console.log('Parametry GET:', params);

    const filePath = path.join(__dirname, `params_${timestamp}.json`);

    fs.writeFile(filePath, JSON.stringify(params, null, 2), 'utf8', (err) => {
        if (err){
            console.error('Nie udało się zapisać pliku:', err.message);
            return res.status(500).type('text/plain; charset=utf-8').send('Błąd serwera: Nie można zapisać pliku.');
        }
        res.json({ ok: 'ok' });
    });
}

function serveStaticAsset(req, res, next){
    const filePath = path.join(ASSETS_DIR, req.path);

    if (!filePath.startsWith(ASSETS_DIR + path.sep)){
        return next();
    }

    fs.readFile(filePath, (err, content) => {
        if (err){
            return next();
        }
        const contentType = mime.contentType(path.basename(filePath)) || 'application/octet-stream';

        res.type(contentType).send(content);
    });
}

function notFound(req, res){
    res.status(404).json({ error: 'Nie znaleziono zasobu', status: 404 });
}

app.get(['/', '/glowna'], homePage);
app.get('/dane', appInfo);
app.get('/html-z-kodu', htmlFromCode);
app.get('/html-z-pliku', htmlFromFile);
app.get('/get_params', getParams);

app.use(serveStaticAsset);
app.use(notFound);

app.listen(PORT, () => {
    console.log(`Serwer działa! Otwórz przeglądarkę pod adresem: http://localhost:${PORT}`);
});
