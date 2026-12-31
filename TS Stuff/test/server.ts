Bun.serve({
    port: 3000,
    fetch(request) {
        console.log(new Date());
        // console.log(`${new Date().toISOString()} Request received: ${request.method} ${request.url}`);
        return new Response("Hello, World!");
    }
});