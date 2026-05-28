import puppeteer from 'puppeteer';

(async () => {
    try {
        const browser = await puppeteer.launch();
        const page = await browser.newPage();
        
        page.on('console', msg => {
            const text = msg.text();
            if (text.includes('Error')) {
                console.log('PAGE LOG ERROR:', text);
            }
        });
        page.on('pageerror', error => console.log('PAGE ERROR STR:', error.message, error.stack));
        
        await page.goto('http://localhost:4174/login', { waitUntil: 'domcontentloaded' });
        
        await page.evaluate(() => {
            const session = {
                id: '5aa2c137-e9b2-44d6-aa0e-876a670b4a33',
                email: 'admin@profeplan.com.br',
                role: 'ADMIN',
                accessLevel: 'GOLD',
                isLoggedIn: true,
                isEmailConfirmed: true
            };
            localStorage.setItem('profeplan_session', JSON.stringify(session));
            localStorage.setItem('supabase_user_id', '5aa2c137-e9b2-44d6-aa0e-876a670b4a33');
        });
        
        console.log("Navigating to /app...");
        await page.goto('http://localhost:4174/app', { waitUntil: 'domcontentloaded', timeout: 10000 });
        
        // wait a bit for rendering
        await new Promise(r => setTimeout(r, 4000));
        
        await browser.close();
    } catch (e) {
        console.error("Puppeteer Script Error:", e);
        process.exit(1);
    }
})();
