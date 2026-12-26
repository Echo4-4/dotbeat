import path from 'node:path';
import express, { Router } from 'express';

// Serves the frontend from the same origin as the API, which the strict sign-in cookies need.
// Only the files the page uses are listed, so server code and .env can never be downloaded.
export const site = Router();
const root = path.join(__dirname, '..', '..');

site.get('/', (_req, res) => res.sendFile('index.html', { root }));
site.get(['/index.html', '/logo.png'], (req, res) => res.sendFile(req.path.slice(1), { root }));
site.use('/css', express.static(path.join(root, 'css')));
site.use('/js', express.static(path.join(root, 'js')));
