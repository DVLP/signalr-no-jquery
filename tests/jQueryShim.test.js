const jqueryFunction = require('../src/jQueryShim');

const { ajax } = jqueryFunction;

let open, send, status, onload, setRequestHeader, response;
function createXHRmock() {
    open = jest.fn();
    status = 200;
    response =''

    send = jest.fn().mockImplementation(function(){});

    setRequestHeader = jest.fn().mockImplementation(function(a, b){})

    const xhrMockClass = function () {
        return {
            open,
            send,
            status,
            setRequestHeader,
            response
        };
    };

    window.XMLHttpRequest = jest.fn().mockImplementation(xhrMockClass);
}

const cases = [{url: 'test?_=0', name: 'with only cacheBuster query', request: 'test?_=1'}, 
   {url: 'test', name: 'with just URL', request: 'test?_=1'}, 
    {url: 'test?dummy=d', name: 'with existing query', request: 'test?dummy=d&_=1'}, 
{url: 'test?dummy=d&_=0', name: 'with query and cachebuster', request: 'test?dummy=d&_=1'}]
cases.forEach(t => 
    test(`Test that cacheBuster works ${t.name}`, () => {
        spyOn(Date.prototype, 'getTime').and.returnValue(1);
    createXHRmock();
    const options = {url: t.url, xhrFields: {withCredentials: true}, data: {data: {}}, type: "GET"}
    
    ajax(options)

    expect(open).toBeCalledWith('GET', t.request);
    
})
    );

test("Test that bind and triggerMessage use the shared object", () => {
    const eventType = "eventType";
    const log = [];

    let sharedObject = {};

    // capture the shared object early with jqueryFunction
    const $connection1 = jqueryFunction(sharedObject);

    // later capture the shared object again and bind a handler
    const $connection2 = jqueryFunction(sharedObject);
    $connection2.bind(eventType, (_, message) => {
        log.push(`Bind captured message "${message}"`);
    })

    // finally, use the initially captures object to trigger a message
    log.push(`Triggering handler with message "Test"`);
    $connection1.triggerHandler(eventType, ["Test"])

    expect(log).toStrictEqual([
        `Triggering handler with message "Test"`,
        `Bind captured message "Test"`
    ])
});
