const express = require('express');
const fs = require('fs');
const app = express();

app.use((req, res, next) => {
// write your logging code here
    // Collect the data
    const userAgent = req.headers['user-agent'].replace(',', '');
    const time = new Date().toISOString();
    const method = req.method;
    const resource = req.url;
    const version = 'HTTP/' + req.httpVersion;
    const status = 200;

    // Create the CSV line
    const logLine = `${userAgent},${time},${method},${resource},${version},${status}\n`;

    // Log to Console
    console.log(logLine);

    // Log to File
    fs.appendFile('log.csv', logLine, (err) => {
        if (err) {
           console.error('Failed to write to log file', err);
        }
        next(); // Move to the next route
    });
});

app.get('/', (req, res) => {
// write your code to respond "ok" here
    res.status(200).send('ok');
});

app.get('/logs', (req, res) => {
// write your code to return a json object containing the log data here
    // Read the file
    fs.readFile('log.csv', 'utf8', (err, data) => {
        if (err) {
            return res.status(500).json({ error: 'Could not read log file'});
        };

        // Transform CSV string into JSON
        // Split by new line, then map each line to an object
        const lines = data.trim().split('\n');
        const jsonLogs = lines.map(line => {
            const [agent, time, method, resource, version, status] = line.split(',');
            return {
                "Agent": agent,
                "Time": time,
                "Method": method, 
                "Resource":resource, 
                "Version": version, 
                "Status": status
            };
        });

        // Send the JSON
        res.status(200).json(jsonLogs);
    });
});

module.exports = app;
