// Both the ordinary fixture and protected memory correction fixture use the
// exact same externalized test app entry. Permit only the single local GET
// navigation and integrity-bound script; never relax the outside-network gate.
export function reviewedFixtureLocalRequest(request,url){
 return request.method()==='GET'&&(request.url()===url&&request.isNavigationRequest()||request.url()===url+'fixture-app.js'&&!request.isNavigationRequest());
}
