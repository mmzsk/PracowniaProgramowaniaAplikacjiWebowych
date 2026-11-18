const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

function wyslijStronke(plik){
    return (req, res) => {
        res.sendFile(path.join(__dirname, 'views', plik));
    };
}

function odbierzForma(req, res){
    console.log('Dane z formularza:', { ...req.body });
    res.redirect('/');
}

app.use('/static', express.static(path.join(__dirname, 'static')));
app.use(express.urlencoded({ extended: true }));

app.get('/', wyslijStronke('index.html'));
app.get('/o-nas', wyslijStronke('o-nas.html'));
app.get('/oferta', wyslijStronke('oferta.html'));
app.get('/kontakt', wyslijStronke('kontakt.html'));
app.post('/kontakt', odbierzForma);

app.listen(PORT, () => {
    console.log(`Adres: http://localhost:${PORT}`);
});
