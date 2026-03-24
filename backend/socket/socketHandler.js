const socketHandler = (io) => {
    io.on("connection", (socket) => {
        console.log("Socket connected:", socket.id);

        // Student joins their own room
        socket.on("join", (userId) => {
            socket.join(`student:${userId}`);
            console.log(`User ${userId} joined room student:${userId}`);
        });

        socket.on("disconnect", () => {
            console.log("Socket disconnected:", socket.id);
        });
    })
}

module.exports = socketHandler;