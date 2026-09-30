const http = require('http');
const fs = require('fs');
const path = require('path');
const mime = require('mime-types');

const PORT = 3000;

function send(res, status, contentType, body) {
    res.writeHead(status, { 'Content-Type': contentType });
    res.end(body);
}


const sendText = (res, body, status = 200) => send(res, status, 'text/plain; charset=utf-8', body);
const sendJson = (res, data, status = 200) => send(res, status, 'application/json; charset=utf-8', JSON.stringify(data));
const sendHtml = (res, html) => send(res, 200, 'text/html; charset=utf-8', html);

function homePage(req, res) {
    sendText(res, 'Strona główna');
}

function appInfo(req, res) {
    sendJson(res, {
        nazwa: 'Aplikacja Node.js',
        wersja: '1.0.0',
        status: 'Działa poprawnie',
        technologie: ['JavaScript', 'Node.js'],
    });
}

function htmlFromCode(req, res) {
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
    sendHtml(res, html);
}

function htmlFromFile(req, res) {
    const filePath = path.join(__dirname, 'strona.html');

    fs.readFile(filePath, 'utf8', (err, content) => {
        if (err) {
            console.error('Nie udało się wczytać pliku:', err.message);
            return sendText(res, 'Błąd serwera: Nie można załadować pliku.', 500);
        }
        sendHtml(res, content);
    });
}

function getParams(req, res, url) {
    const timestamp = Date.now();
    const params = Object.fromEntries(url.searchParams);

    console.log('Parametry GET:', params);

    const filePath = path.join(__dirname, `params_${timestamp}.json`);

    fs.writeFile(filePath, JSON.stringify(params, null, 2), 'utf8', (err) => {
        if (err) {
            console.error('Nie udało się zapisać pliku:', err.message);
            return sendText(res, 'Błąd serwera: Nie można zapisać pliku.', 500);
        }
        sendJson(res, { ok: 'ok' });
    });
}

function notFound(req, res) {
    sendJson(res, { error: 'Nie znaleziono zasobu', status: 404 }, 404);
}

function serveStaticAsset(req, res, url) {
    const safePath = path.normalize(url.pathname).replace(/^(\.\.[\/\\])+/, '');
    const filePath = path.join(__dirname, 'assets', safePath);

    fs.readFile(filePath, (err, content) => {
        if (err) {
            return notFound(req, res);
        }
        const contentType = mime.lookup(filePath) || 'application/octet-stream';

        send(res, 200, contentType, content);
    });
}

const routes = {
    '/': homePage,
    '/glowna': homePage,
    '/dane': appInfo,
    '/html-z-kodu': htmlFromCode,
    '/html-z-pliku': htmlFromFile,
    '/get_params': getParams,
};

const server = http.createServer((req, res) => {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const handler = routes[url.pathname];
    
    if (handler) {
        handler(req, res, url);
    } else {
        serveStaticAsset(req, res, url);
    }
});

server.listen(PORT, () => {
    console.log(`Serwer działa! Otwórz przeglądarkę pod adresem: http://localhost:${PORT}`);
});