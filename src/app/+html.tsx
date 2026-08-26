export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <meta http-equiv="X-UA-Compatible" content="IE=edge" />
        <title>The App Workshop — invent an app from a problem you see</title>
        <meta
          name="description"
          content="A friendly app-design adventure for young inventors: spot a problem, build the big idea, make a money plan, and earn your blueprint badges."
        />
        <meta name="theme-color" content="#4C3ED9" />
        {/* Height reset — REQUIRED: without it #root collapses to 0 height and the app appears blank. */}
        <style
          id="expo-reset"
          dangerouslySetInnerHTML={{
            __html: 'html,body,#root{height:100%;margin:0;padding:0}#root{display:flex}body{overflow:hidden}',
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
