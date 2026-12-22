// Parcours rapide de toutes les pages en démo : aucune erreur, pas de débordement.
// Lancer : npm run build && npx vite preview --port 4319 puis npm run smoke
const { chromium } = require('playwright')
const BASE = process.env.SMOKE_URL || 'http://localhost:4319'
;(async () => { const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] }); let bad = 0
for (const [w,h,tag] of [[1440,900,'d'],[390,844,'m']]) {
const ctx = await b.newContext({ viewport: { width: w, height: h }, permissions: ['microphone', 'camera'] }); const p = await ctx.newPage()
const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/Failed to load resource|favicon/.test(m.text()) && errs.push('console: ' + m.text()))
await p.addInitScript(() => { try { sessionStorage.setItem('kollab-demo-tour', 'done') } catch {} })
await p.goto(BASE + '/app/?demo=1'); await p.waitForTimeout(1000)
const check = async (name) => { const sw = await p.evaluate(() => document.documentElement.scrollWidth); if (sw > w + 1 || errs.length) { bad++; console.log('FAIL', tag, name, sw, errs.splice(0)) } }
for (const path of ['/', '/tableau', '/sprints', '/planning', '/revues', '/chat', '/documents', '/equipe', '/projet', '/reglages']) { await p.goto(BASE + '/app' + path); await p.waitForTimeout(700); await check(path) }
await p.goto(BASE + '/app/tableau'); await p.waitForTimeout(600); await p.locator('.board .task:visible').first().click(); await p.waitForTimeout(500); await check('task open'); if (!await p.locator('.task-modal, .pt-screen').count()) { bad++; console.log('FAIL no task modal') }
await p.keyboard.press('Escape')
await p.goto(BASE + '/app/sprints'); await p.waitForTimeout(600); await p.locator('.backlog-title').first().click(); await p.waitForTimeout(500); await check('backlog task'); await p.keyboard.press('Escape')
await p.goto(BASE + '/app/sprints?poker=1'); await p.waitForTimeout(600); await check('poker')
await p.goto(BASE + '/app/documents'); await p.waitForTimeout(600); await p.locator('.nk-card, .nk-row:not(.nk-add)').first().click(); await p.waitForTimeout(1200); await check('note'); await p.keyboard.press('Escape'); await p.waitForTimeout(400)
if (!await p.locator('.fd-tile').count()) { bad++; console.log('FAIL no folders') } else { await p.locator('.fd-tile', { hasText: 'Client Dupont' }).click(); await p.waitForTimeout(500); await check('folder') }
await p.locator('.doc-card.kind-pdf').first().click(); await p.waitForTimeout(1200); await check('pdf'); await p.keyboard.press('Escape')
await p.goto(BASE + '/app/chat'); await p.waitForTimeout(600); if (await p.locator('.discord-pill:visible').count()) await p.locator('.discord-pill:visible').first().click(); else { await p.locator('.chan-pick').click(); await p.waitForTimeout(300); await p.locator('.chan-discord').click() }; await p.waitForTimeout(500); await check('discord'); if (!await p.locator('.discord-card').count()) { bad++; console.log('FAIL no discord cards') }
await p.keyboard.press('Escape')
await p.goto(BASE + '/app/chat'); await p.waitForTimeout(600); if (!await p.locator('.call-ic').count()) { bad++; console.log('FAIL no call icons') } else { await p.locator('.call-ic').first().click(); await p.waitForTimeout(3500); await check('call'); if (!await p.locator('.call-stage .call-tile').count()) { bad++; console.log('FAIL call not active') } await p.locator('.cb.end').click(); await p.waitForTimeout(400) }
await p.goto(BASE + '/app/planning'); await p.waitForTimeout(600); if (!await p.locator('.pl-chip, .pl-item').count()) { bad++; console.log('FAIL planning vide') } await p.locator('.pl-head .btn:not(.soft)').click(); await p.waitForTimeout(400); await check('agendas'); if (!await p.locator('.pl-tile').count()) { bad++; console.log('FAIL no agenda dialog') } await p.keyboard.press('Escape')
await p.goto(BASE + '/app/'); await p.waitForTimeout(500); await p.keyboard.press('Control+k'); await p.waitForTimeout(300); await check('cmdk')
await p.keyboard.press('Escape'); if (await p.locator('.client-btn').isVisible()) await p.locator('.client-btn').click(); else { await p.locator('.members-btn, .stack-btn, button:has(.stack-avatars)').first().click(); await p.waitForTimeout(300); await p.getByRole('menuitem', { name: 'Partager avec un client' }).click() } await p.waitForTimeout(500); if (await p.getByRole('button', { name: 'Créer le lien' }).count()) await p.getByRole('button', { name: 'Créer le lien' }).click(); await p.waitForTimeout(400); await check('partage client')
// Avancer une tâche depuis l'accueil le dit et s'annule, une mention ouvre son message, une fiche commentée s'ouvre en haut.
await p.goto(BASE + '/app/'); await p.waitForTimeout(500); await p.locator('.day-task .btn').first().click(); await p.waitForTimeout(400); if (!await p.locator('.toast-action').count()) { bad++; console.log('FAIL', tag, 'accueil sans Annuler') } else { await p.locator('.toast-action').click(); await p.waitForTimeout(300) }
await p.locator('.notif-btn:visible').first().click(); await p.waitForTimeout(300); await p.locator('.notif-main:visible').first().click(); await p.waitForTimeout(1300); await check('notification'); if (!await p.locator('.msg-wrap.found').count()) { bad++; console.log('FAIL', tag, 'notification sans son message') }
await p.goto(BASE + '/app/tableau?tache=' + await p.evaluate(() => JSON.parse(localStorage.getItem('kollab-demo-v1')).comments[0].taskId)); await p.waitForSelector('.tc-item'); await p.waitForTimeout(500); if (await p.evaluate(() => [...document.querySelectorAll('.task-modal, .pt-screen, .pt-screen *')].some((e) => e.scrollTop > 0))) { bad++; console.log('FAIL', tag, 'fiche commentée déjà défilée') }
await p.goto(BASE + '/c/demo'); await p.waitForTimeout(800); await check('page client'); if (!await p.locator('.cv-hero').count()) { bad++; console.log('FAIL page client vide') }
await ctx.close() }
console.log(bad ? `${bad} problème(s)` : 'OK'); await b.close(); process.exit(bad ? 1 : 0) })()
