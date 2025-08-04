const http = require('http');
const mongoose = require('mongoose');
require('dotenv').config();

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    age: {
        type: Number,
        default: 18
    }
})


const User = mongoose.model('User', userSchema);

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.DBURI);
        console.log("DB connected");
    } catch (error) {
        console.log("DB not connected");
    }
}
connectDB();

const port = 3000;



const server = http.createServer(async (req, res) => {
    //GET
    if (req.url === '/' && req.method === 'GET') {
        try {
            const users = await User.find();
            res.writeHead(200, { 'content-type': 'application/json' })
            res.end(JSON.stringify(users));
        } catch (error) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Error fetching users', details: error.message }));
        }
        //POST
    } else if (req.url === '/create' && req.method === 'POST') {
        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', async () => {
            try {
                const parsedData = JSON.parse(body);

                const newUser = new User(parsedData);
                const savedUser = await newUser.save();

                res.writeHead(201, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({
                    message: "User created successfully",
                    user: savedUser
                }));
            } catch (error) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({
                    error: "Invalid input or DB error",
                    details: error.message
                }));
            }
        });
        //PUT
    } else if (req.url.startsWith('/update/') && req.method === 'PUT') {
        const urlParts = req.url.split('/');
        const id = urlParts[2];

        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', async () => {
            try {
                const parsedData = JSON.parse(body);

                const updatedUser = await User.findByIdAndUpdate(id, parsedData, { new: true });

                if (!updatedUser) {
                    res.writeHead(404, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'User not found' }));
                    return;
                }

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ message: 'User updated successfully', user: updatedUser }));
            } catch (error) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Update failed', details: error.message }));
            }
        });
        //DELETE
    } else if (req.url.startsWith('/delete/') && req.method==='DELETE') {
        const urlParts = req.url.split('/');
        const id = urlParts[2];

        try {
            const deletedUser = await User.findByIdAndDelete(id);

            if (!deletedUser) {
                res.writeHead(404, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'User not found' }));
                return;
            }

            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({
                message: 'User deleted successfully',
                user: deletedUser
            }));
        } catch (error) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Error deleting user', details: error.message }));
        }
    } else {
        res.write('page not found');
        res.end();
    }
});

server.listen(port, () => {
    console.log(`Server running at ${port}`);
});
