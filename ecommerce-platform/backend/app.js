const express = require('express')
const path = require('path')
const { createApp } = require('./src/createApp')

const app = createApp()

// Serve static files from uploads folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

module.exports = app
