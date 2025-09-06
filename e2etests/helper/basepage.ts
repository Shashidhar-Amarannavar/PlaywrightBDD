import { setDefaultTimeout, Before, After, BeforeAll, AfterAll, Status, BeforeStep } from "@cucumber/cucumber";
import { Page, Browser, BrowserContext, chromium, firefox } from "playwright";
import dotenv from "dotenv";

setDefaultTimeout(1000 * 60 * 2);

let browser: Browser;
let context: BrowserContext;
let page: Page;


BeforeAll(async function () {
    dotenv.config();
    let browserName = process.env.browser;
    
    switch (browserName) {
        case 'chrome':
            browser = await chromium.launch({ headless: false, channel: "chrome", args: ['--start-maximized'] });
            break;
        case 'firefox':
            browser = await firefox.launch({ headless: false, args: ['--start-maximized'] });
            break;
        default:
            browser = await chromium.launch({ headless: false, args: ['--start-maximized'] });
            break;
    }
});

Before(async function (scenario) {
    context = await browser.newContext({ viewport: null, javaScriptEnabled: true });
    page = await context.newPage();
    console.log("Scenario Outline: "+scenario.pickle.name);

});

BeforeStep(async function(scenario) {
    console.log(scenario.pickleStep.text);
})

// AfterStep(async function() {
// })

After(async function ({ pickle, result }) {
    if (result?.status === Status.FAILED) {
        const img = await page.screenshot({ path: `./test-reports/screenshots/${pickle.name}.png`, type: "png" })
        this.attach(img, "image/png");
    }
    console.log(`>>>>>>>>>>> ${result?.status} >>>>>>>>>>>\n`);
    await page.close();
    await context.close();
});

AfterAll(async function () {
    await browser.close();
})

export function getPage(): Page {
    return page;
}