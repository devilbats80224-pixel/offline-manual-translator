// Only the explicit callable app/fixture readiness is relevant to the next
// functional operation. Do not await unrelated assets or window.load. A
// genuinely unmounted or stalled page still fails its explicit readiness.
export async function navigateToFixtureReady(page,url,ready){
 await page.goto(url,{waitUntil:'commit'});
 await page.waitForFunction(ready);
}
