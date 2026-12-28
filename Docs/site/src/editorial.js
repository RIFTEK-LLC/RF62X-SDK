// Keep editorial changes separate from imported Sphinx data and preserve its anchors.
const sections=(title,lead,items)=>({
 title,lead,toc:items.map(([id,name])=>[id,name,'h2']),
 body:items.map(([id,name,html])=>'<section id="'+id+'"><h2>'+name+'</h2>'+html+'</section>').join('')
});

function contents(doc,menu){
 const ru=doc.lang==='ru';
 const groups=Array.from(new Set(menu.map(item=>item.group)));
 const entries=groups.map((group,i)=>{
  const pages=menu.filter(p=>p.group===group&&p.route!==doc.route);
  const links=pages.map(p=>'<li><a href="'+p.route+'">'+p.label+'</a></li>').join('');
  const id=group==='Создание проекта'?'rf62x-sdk-creating-project':ru?'chapter-'+i:'about';
  return [id,group,'<ul>'+links+'</ul>'];
 });
 const title=ru?'Оглавление':'Contents';
 const result=sections(title,'',entries);
 const id=ru?'rf62x':'welcome-to-rf62x-sdk-s-documentation';
 result.body='<h1 id="'+id+'">'+title+'</h1><div class="book-index">'+result.body+'</div>';
 return result;
}

const intro=sections('Введение',
 'RF62X-SDK — набор библиотек для работы с лазерными сканерами РФ627 и РФ629 компании РИФТЭК. С помощью SDK приложение находит сканеры в сети, получает профили поверхности и управляет параметрами измерений.',[
 ['id3','Архитектура SDK',`
 <p><strong>RF62X-Core</strong> — ядро на C99. Оно определяет типы данных и функции обмена со сканером. При прямом подключении ядра нужно реализовать работу с памятью, сетью и вводом-выводом для своей платформы.</p>
 <p><strong>RF62X-Wrappers</strong> — обёртки над ядром. В них уже реализованы платформозависимые функции. В руководстве описаны интерфейсы для C, C++, C# и Python, а также приведены примеры для LabVIEW и MATLAB.</p>`],
 ['id4','Подключение к проекту',`
 <p>SDK можно подключить как библиотеку или включить его исходные файлы в проект.</p>
 <ul><li><strong>Готовая библиотека.</strong> Выберите архив для своего языка на <a href="https://github.com/RIFTEK-LLC/RF62X-SDK/releases">странице выпусков</a>. Для C и C++ доступны статическая и динамическая компоновка.</li>
 <li><strong>Исходный код.</strong> <a href="/ru/1.getting_started/4.loading_sdk/">Клонируйте репозиторий с подмодулями</a>. Библиотеку можно собрать отдельно или добавить исходные файлы в проект.</li></ul>
 <p>Настройка среды для каждого языка описана в разделе <a href="/ru/2.creating_project/intro/">«Создание проекта»</a>.</p>`],
 ['id5','Возможности SDK',`
 <ul><li><strong>Измерения.</strong> Запуск и остановка измерений, получение профилей поверхности и кадров с матрицы.</li>
 <li><strong>Запись профилей.</strong> Сохранение последовательности профилей в памяти сканера и загрузка дампа на компьютер.</li>
 <li><strong>Настройка.</strong> Чтение и изменение параметров, запись и сохранение калибровочной таблицы.</li>
 <li><strong>Управление устройством.</strong> Поиск сканеров, перезагрузка и сброс, обмен данными с периферией.</li></ul>
 <p>Для обмена по UDP сканеры RF627 v20.x.x.x используют RF627-Protocol, а RF627 и RF629 v2.x.x — RF62X-Protocol.</p>`],
 ['id6','Изменения по версиям','<p>Изменения и файлы библиотек сгруппированы по версиям в <a href="https://github.com/RIFTEK-LLC/RF62X-SDK/releases">истории выпусков RF62X-SDK</a>.</p>']
]);
intro.body='<span id="id1"></span><span id="id2"></span>'+intro.body;

import {current} from './current';
export function edit(doc,menu){
 return current(original(doc,menu));
}
function original(doc,menu){
 if(doc.key==='index')return {...doc,...contents(doc,menu)};
 if(doc.lang==='en'){
  if(!doc.home)return doc;
  return {...doc,lead:'RF62X-SDK lets applications discover RF627 laser scanners, read profiles and configure device parameters.',body:doc.body.replace('The RF627X SDK consist of two parts:', 'The SDK has two layers:')};
 }
 if(doc.home)return {...doc,...intro};
 let body=doc.body;
 if(doc.key.endsWith('5.running_sdk_examples')){
  body=body.replace(/<p>Для быстрого старта[\s\S]*?<\/p>/,'<p>Примеры из каталога <code>Examples</code> показывают, как найти сканер, получить профиль или кадр матрицы, изменить параметры и скачать дамп. Выберите ниже инструкцию для своего языка и среды разработки.</p>');
 }
 if(doc.key.endsWith('4.loading_sdk')){
  body=body.replace(/Для разработчиков, которые хотят скачать[^:]*:/g,'').replace('Установите git-клиент на свой локальный компьютер (если ещё не установлен)','Установите Git, если он ещё не установлен.');
 }
 if(doc.key.endsWith('3.preinstall_and_setup')){
  body=body.replace(/Есть несколько вариантов построения[\s\S]*?для:/,'В руководстве описана сборка SDK с помощью следующих инструментов:').replace(/Если вы знакомы с CMake,[\s\S]*?среды\./,'Проект можно открыть и в другой среде разработки с поддержкой CMake.').replace(/Если возникли сложности[\s\S]*?инструкции:/,'Инструкции по установке:').replaceAll('оффициальном','официальном');
 }
 if(doc.key.includes('4.api_description/')){
  body=body.replaceAll('<dt><strong>Прототип:</strong></dt>','<dt class="signature"><strong>Прототип</strong></dt>')
   .replaceAll('Пример в коде:', 'Пример использования').replaceAll('доступные сканера','доступные сканеры')
   .replaceAll('Ethernet интерфейсе','интерфейсе Ethernet');
 }
 return {...doc,body};
}
