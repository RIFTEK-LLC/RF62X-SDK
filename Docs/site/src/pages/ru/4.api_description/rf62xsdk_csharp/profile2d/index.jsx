import React from 'react';
import Manual from '@site/src/Manual';
import catalog from '@site/src/manual/catalog.json';
const doc = {...catalog.ru.find(page => page.route === '/ru/4.api_description/rf62xsdk_csharp/profile2d/'), body:'', toc:[]};
export default function Page(){return <Manual doc={doc}/>}
