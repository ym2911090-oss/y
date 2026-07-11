const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);
const mongoose = require('mongoose');

// ضع رابط الاتصال الخاص بـ MongoDB هنا
const dbURI = 'ضع_رابط_MongoDB_هنا'; 
mongoose.connect(dbURI)
    .then(() => console.log('تم الاتصال بقاعدة البيانات'))
    .catch(err => console.log(err));

const MessageSchema = new mongoose.Schema({
    phone: String,
    msg: String,
    date: { type: Date, default: Date.now }
});
const Message = mongoose.model('Message', MessageSchema);

app.use(express.static(__dirname));
app.get('/', (req, res) => res.sendFile(__dirname + '/index.html'));

io.on('connection', (socket) => {
    Message.find().sort({date: 1}).then(msgs => socket.emit('load messages', msgs));
    
    socket.on('chat message', (data) => {
        const newMessage = new Message(data);
        newMessage.save();
        io.emit('chat message', data);
    });
});

http.listen(3000, () => console.log('التطبيق يعمل على http://localhost:3000'));