import {reference,lifecycle,related} from './methods';
import {profilePage} from './profiles';
import {Prism} from 'prism-react-renderer';
import snapshot from './sdk-2.29.1.json';

const repo='https://github.com/RIFTEK-LLC/RF62X-SDK';
const tag='v2.29.1';
const src=repo+'/blob/'+tag+'/';
const core='https://github.com/RIFTEK-LLC/RF62X-Core/blob/87486015a90c5c425f777bfb8dfcb5462eb70793/src/';
const link=(url,label)=>'<a href="'+url+'">'+label+'</a>';
const p=s=>'<p>'+s+'</p>';
const release=link(repo+'/releases/tag/'+tag,'RF62X-SDK 2.29.1');
function code(lang,s){
 const grammar=Prism.languages[lang==='cs'?'clike':lang]||Prism.languages.plain;
 return '<div class="highlight"><pre>'+Prism.highlight(s,grammar,lang)+'</pre></div>';
}
const names={c:'C',cpp:'C++',cs:'C#',py:'Python'};
const paths={c:'c',cpp:'cpp',cs:'csharp',py:'python'};
const file={c:core+'rf62X_sdk.h',cpp:src+'RF62X-Wrappers/Cpp/src/rf62Xsdk.h',cs:src+'RF62X-Wrappers/CSharp/RF62X-SDK/RF62X-SDK.cs',py:src+'RF62X-Wrappers/Python/PYSDK_SMART.py'};
const api=k=>'/ru/4.api_description/rf62xsdk_'+paths[k]+'/'+(k==='py'?'rf62xsdk_python':'rf627smart')+'/';
const demos=k=>'/ru/tutorial/rf62xsdk_'+paths[k]+'/';
const slug=s=>s.toLowerCase().replaceAll('_','-');
const profileUrl=k=>api(k).replace(/[^/]+\/$/,'profile2d/');
const profileName={c:'rf627_profile2D_t',cpp:'profile2D',cs:'RF62X.Profile2D',py:'Словарь профиля'};
const methods={
 c:['search_scanners','connect_to_scanner','get_profile2D_from_scanner','get_frame_from_scanner','read_params_from_scanner','get_dumps_profiles_from_scanner'],
 cpp:['search','connect','get_profile2D','get_frame','read_params','get_dumps_profiles'],
 cs:['Search','Connect','GetProfile','GetFrame','ReadParams','GetDumpsProfiles'],
 py:['search','connect','get_profile2D','get_frame','read_params','get_dumps_profiles']
};
function overview(k,make){
 const url=profileUrl(k).replace('profile2d/','');
 const list=items=>'<ul>'+items.map(([path,name,note])=>'<li>'+link(path,name)+' — '+note+'</li>').join('')+'</ul>';
 const smart={c:'Функции RF62X Smart',cpp:'Класс rf627smart',cs:'Класс RF62X.RF627smart',py:'Модуль PYSDK_SMART'}[k];
 const legacy={c:'RF627old',cpp:'Класс rf627old',cs:'Класс RF62X.RF627old',py:'rf627_device'}[k];
 const notes=['поиск устройств в сети','подключение к выбранному устройству','получение профиля','чтение кадра матрицы','чтение параметров сканера','выгрузка профилей из памяти'];
 return make({
  c:'Подключите rf62Xcore.h и rf62X_sdk.h. Функции принимают указатель на сканер, полученный при поиске.',
  cpp:'Объявления классов находятся в rf62Xsdk.h и rf62Xtypes.h, в пространстве имён SDK::SCANNERS::RF62X.',
  cs:'Подключите сборку RF62X-SDK.dll и добавьте using SDK.SCANNERS. Классы сканеров и профиля вложены в RF62X.',
  py:'Модуль PYSDK_SMART предоставляет функции работы со сканером. Передавайте им объект из списка, который возвращает search().'
 }[k],[
  ['interface','Состав API',list([
   [url+'init_sdk/','Инициализация SDK',init[k].slice(0,3).join(', ')],
   [url+'rf627old/',legacy,'интерфейс прежнего поколения RF627'],
   [api(k),smart,'управление сканером и получение данных'],
   [profileUrl(k),profileName[k],'точки, пиксели, яркость и поля заголовка']
   ,...(k==='cpp'||k==='cs'?[[url+'types/',k==='cpp'?'Классы данных':'Параметры и перечисления','методы объектов, которые возвращает сканер']]:[])
  ])],
  ['methods','Основные вызовы Smart',list(methods[k].map((m,i)=>[api(k)+'#'+slug(m),m+'()',notes[i]]))],
  ['examples','Примеры',p(link(demos(k),'Исходный код примеров на '+names[k]))]
 ],'Обзор API · '+names[k]);
}
const clone='git clone --recursive --branch '+tag+' '+repo+'.git\ncd RF62X-SDK';
const build=k=>'cmake -S '+(k==='core'?'RF62X-Core':'.')+' -B build-'+k+' -G "Visual Studio 17 2022" -A x64'+(k==='core'?'':' -D_SUBMODULE_CACHE_OVERWRITE=OFF "-D_WRAPPER_LANGUAGE='+names[k]+'" -D_RF62X_SDK_EXAMPLES=ON')+'\ncmake --build build-'+k+' --config Release';
const packages=[['C99','C99'],['C++17','C++'],['C# · .NET Framework 4.8.1','CSharp'],['Python 3.7+','Python']];
const downloads='<ul>'+packages.map(([name,f])=>'<li>'+name+' — '+link(repo+'/releases/download/'+tag+'/'+encodeURIComponent(f)+'_MSVC2022_64bit.zip',f+'_MSVC2022_64bit.zip')+'</li>').join('')+'</ul>';
const pyStart=`import PYSDK_SMART as sdk

sdk.sdk_init()
try:
    print(sdk.sdk_version())
    for scanner in sdk.search(500):
        print(sdk.get_info(scanner))
finally:
    sdk.sdk_cleanup()`;
const init={
 c:['core_init()','sdk_version()','core_cleanup()',`#include <stdio.h>
#include "rf62Xcore.h"

int main(void) {
    if (!core_init()) return 1;
    puts(sdk_version());
    core_cleanup();
    return 0;
}`],
 cpp:['sdk_init()','sdk_version()','sdk_cleanup()',`#include <iostream>
#include "rf62Xsdk.h"
using namespace SDK::SCANNERS::RF62X;

int main() {
    if (!sdk_init()) return 1;
    std::cout << sdk_version() << std::endl;
    sdk_cleanup();
}`],
 cs:['RF62X.SdkInit()','RF62X.SdkVersion()','RF62X.SdkCleanup()',`using System;
using SDK.SCANNERS;

class Program {
    static void Main() {
        if (!RF62X.SdkInit()) return;
        try {
            Console.WriteLine(RF62X.SdkVersion());
            var scanners = RF62X.RF627smart.Search(500);
            Console.WriteLine(scanners.Count);
        } finally {
            RF62X.SdkCleanup();
        }
    }
}`],
 py:['sdk_init()','sdk_version()','sdk_cleanup()',pyStart]
};
function tutorial(k){
 const ids={cs:['rf62x','how-to-use-rf62x-sdk-csharp-get-profile'],py:['rf62x','how-to-use-rf62x-sdk-python-get-profile','id2','how-to-use-rf62x-sdk-python-get-set-params']}[k]||[];
 return Object.entries(snapshot.examples[k]).map(([type,item],i)=>{
  const title=['Поиск сканеров','Получение профиля','Кадр матрицы','Чтение и изменение параметров','Запись и выгрузка дампа'][i];
  const hint=['При отсутствии устройств проверьте IP-адрес сетевого адаптера и маску. Пустой список сам по себе не означает сбой инициализации.',
   'Проверьте, что сканер передаёт профили. '+link(profileUrl(k),'Структура профиля и форматы данных')+'.',
   'Кадр содержит изображение с матрицы, а не координаты X и Z. Проверьте ширину, высоту и размер данных.',
   'Пример меняет настройки устройства. Перед запуском проверьте выбранный сканер и сохраните исходные значения.',
   'Пример управляет записью на устройстве. До запуска выгрузите нужные данные из памяти сканера.'][i];
  return [ids[i]||(i?'id'+i:'rf62x'),title,p(hint)+p(link(src+item.path,item.path))+'<details><summary>Исходный код · '+names[k]+'</summary>'+code(k,item.code)+'</details>'];
 });
}
function page(doc,title,lead,items){
 const toc=items.flatMap(([id,name,html])=>[[id,name,'h2'],...Array.from(html.matchAll(/<h3 id="([^"]+)" data-toc="([^"]+)">/g),m=>[m[1],m[2],'h3'])]);
 const body=items.map(([id,name,html])=>'<section id="'+id+'"><h2>'+name+'</h2>'+html+'</section>').join('');
 const archiveIds=Array.from(doc.body.matchAll(/\sid="([^"]+)"/g),m=>m[1]);
 const aliases=Array.from(new Set(archiveIds)).filter(id=>!body.includes('id="'+id+'"'))
  .map(id=>'<span id="'+id+'"></span>').join('');
 return {...doc,title,toc,lead,body:aliases+(doc.home?'':'<h1>'+title+'</h1>'+p(lead))+body};
}
const install='Для сборки из исходников установите Git и CMake. В проекте указан минимум 3.13. Для команд с генератором Visual Studio 17 2022 используйте CMake 3.21 или новее и Visual Studio 2022 с компонентами разработки классических приложений на C++.';
const dotnet='В проекте RF62X-SDK.csproj указан .NET Framework 4.8. Готовая сборка 2.29.1 рассчитана на 4.8.1. Для повторения сборки установите Developer Pack 4.8.1 и выберите платформу x64.';
const csLib='Добавьте ссылку на управляемую сборку RF62X-SDK.dll. Нативную libRF62X-SDK.dll из той же конфигурации скопируйте рядом с EXE. Обе библиотеки нужны при запуске. При DllNotFoundException проверьте также зависимости нативной DLL и разрядность процесса.';
const native='Добавьте include в пути заголовков. Для статической компоновки используйте lib/release/RF62X-SDK.lib, ws2_32.lib и iphlpapi.lib. Для динамической — импортную библиотеку из bin/release и DLL из той же папки рядом с программой. Для Debug замените release на debug. Не подключайте обе версии одновременно.';
const python='Распакуйте архив в отдельный каталог. Запускайте Python x64 из папки с PYSDK_SMART.py и RF62X-SDK.dll: модуль загружает библиотеку по пути относительно текущей рабочей папки.';
const ready='Подключите сканер к Ethernet. Проверьте, что адрес компьютера и адрес сканера различаются и находятся в одной подсети. При нескольких адаптерах проверьте, через какой из них доступен сканер.';
const groups=k=>p(link(api(k),'Справочник Smart')+' · '+link(demos(k),'Примеры на '+names[k]));
const comp=k=>[
 ['cmake','CMake',p(install)+code('plain',build(k))],
 ['qt-creator','Qt Creator',p('Откройте '+(k==='core'?'RF62X-Core/CMakeLists.txt':'корневой CMakeLists.txt')+' как проект CMake. Выберите комплект инструментов x64 и отдельный каталог сборки.'+(k==='core'?'':' В начальных параметрах CMake укажите _SUBMODULE_CACHE_OVERWRITE=OFF и _WRAPPER_LANGUAGE='+names[k]+'.'))],
 ['visual-studio','Visual Studio',p('Откройте решение в build-'+k+', выберите Release и x64. Соберите цель '+(k==='core'?'RF62X-Core':'RF62X-SDK')+'.')],
 ['id2','Результат сборки',p(k==='core'?'Статическая библиотека ядра не включает реализацию сетевого адаптера. Для приложения подключите соответствующую обёртку.':'В исходниках этой версии цель '+names[k]+' объявлена как '+(k==='c'?'SHARED':'STATIC')+'. В готовом архиве есть обе конфигурации компоновки. Для проверки запустите пример поиска.')]];

export function current(doc){
 const key=doc.key.split('/').pop();
 const make=(lead,sections,title=doc.label)=>page(doc,title,lead,sections);
 if(key==='index')return doc;
 if(doc.lang==='en'){
  if(doc.home)return make('RF62X-SDK 2.29.1 is a set of libraries for developing applications that work with RIFTEK RF62X series laser scanners.',[
   ['core-features','Measurements and configuration',p('Discover devices, acquire profiles or sensor frames, read and write settings, and download recorded profiles. Profile formats depend on the protocol version and data type.')],
   ['supported-compilers','Windows x64 packages',downloads],
   ['resources','Release notes',p(release+' fixes Windows handle leaks during repeated searches and channel initialization failures.')]],'Overview');
  if(key==='getting_started')return make('The prebuilt packages target Windows x64. Choose the archive for your language.',[
   ['scanner-compatibility','Scanner compatibility',p('Examples of model and firmware combinations include RF627 with 20.x.x.x (RF627-Protocol) and RF627 or RF629 with 2.x.x (RF62X-Protocol). This list is not exhaustive. Available commands and parameters depend on the model and firmware.')],
   ['installing-software','Downloads',downloads],
   ['clone-the-repository-using-the-following-commands','Source checkout',p('Install Git, CMake 3.21 or later and Visual Studio 2022 with Desktop development with C++. Include nested submodules.')+code('plain',clone)],
   ['running-rf62x-sdk-tutorials','Examples',p('Connect your scanner to the same subnet as the PC. For C and C++, run the search executable in examples/release. For Python, run the following command from the extracted directory.')+code('plain','python SEARCH_EXAMPLE.py')],
   ['compiling-examples-in-c-from-source','Build C examples',code('plain',build('c'))]]);
  if(key==='rf62X_core')return make('RF62X-Core implements the device protocols in C99. Supply platform-specific memory, I/O and network functions or use a wrapper.',[
   ['how-to-compile','Source',code('plain',clone)],['cmake','CMake · Windows x64',code('plain',build('core'))],
   ['interfaces','Public headers',p(link(core+'rf62X_core.h','Platform initialization')+' · '+link(file.c,'Scanner functions'))]]);
  return make('Initialize the SDK once. Disconnect devices before calling cleanup.',Object.keys(names).map((k,i)=>[['c-library','cpp','net-library','python'][i],names[k],p(['Link the static library or deploy the DLL with your application.','Use C++17.','Reference RF62X-SDK.dll and deploy libRF62X-SDK.dll next to the executable. Target x64 and .NET Framework 4.8.1.','Run from the directory containing PYSDK_SMART.py and RF62X-SDK.dll.'][i])+code(k,init[k][3])+p(link(src+snapshot.examples[k].PROFILE.path,'Profile example'))]));
 }
 if(doc.home)return {...doc,lead:doc.lead.replace('RF62X-SDK —','RF62X-SDK 2.29.1 —'),body:doc.body.replace(/<p>Изменения и файлы.*?<\/p>/,p(release+' — исправлены утечки дескрипторов Windows при повторном поиске недоступных устройств и ошибках инициализации канала.')+p('<strong>2.29.0</strong> — добавлена поддержка протокола профиля 1.4. '+link(profileUrl('cpp')+'#formats','Форматы данных профиля')+'.'))};
 if(key==='2.compatibility')return make('Готовые библиотеки '+release+' собраны для Windows x64.',[
  ['id2','Языки и среды',p('C99 и C++17 — MSVC 2022. C# — .NET Framework 4.8.1. Python — 3.7 и новее, 64-разрядный интерпретатор.')],
  ['id3','Платформы',p('Разрядность приложения и нативной библиотеки должна совпадать. Для другой платформы потребуется сборка из исходников и проверка соответствующей обёртки.')],
  ['id4','Устройства',p('Примеры сочетаний модели и версии прошивки: РФ627 с прошивкой 20.x.x.x (RF627-Protocol), РФ627 и РФ629 с прошивкой 2.x.x (RF62X-Protocol). Это не полный перечень поддерживаемых моделей и версий прошивок.')+p('RF627old и RF627smart используют разные интерфейсы. Для Smart выбирайте методы семейства RF62X Smart. Список параметров и набор команд зависят от модели и прошивки.')]]);
 if(key==='3.preinstall_and_setup')return make(ready,[['install-software','Инструменты разработки',p(install)+p(dotnet)+p(python)]]);
 if(key==='4.loading_sdk')return make('Библиотеки и исходный код '+release+'.',[
  ['packages','Пакеты Windows x64',downloads],['git','Исходный код и подмодули',code('plain',clone)+p('Если проект уже клонирован, выполните из корня текущей версии:')+code('plain','git submodule update --init --recursive')+p('Архив Source code с GitHub не включает содержимое подмодулей. Проверьте, что каталоги RF62X-Core и его зависимостей заполнены.') ]]);
 if(key==='5.running_sdk_examples')return make(ready,[
  ['c-c','C и C++',p('В распакованном архиве откройте examples/release. Запустите пример поиска из консоли. Сверьте серийный номер устройства, затем запустите пример получения профиля.')+groups('c')+groups('cpp')],
  ['c','C#',p('В каталоге Release запустите SEARCH_EXAMPLE.exe. Оставьте обе DLL рядом с ним.')+groups('cs')],
  ['python','Python',p(python)+code('plain','python SEARCH_EXAMPLE.py\npython PROFILE_EXAMPLE.py')+groups('py')]]);
 if(doc.key.includes('creating_project')){
  if(key==='cpp')return make(native,[['visual-studio-rf62x-sdk','Visual Studio · C',code('c',init.c[3])],['qt-creator-cmake-rf62x-sdk','C++17',code('cpp',init.cpp[3])],['creating-project-rf62xsdk-cpp-qt-with-source','Сборка с исходниками',p(link('/ru/3.sdk_compilation/rf62xsdk_c/','C')+' · '+link('/ru/3.sdk_compilation/rf62xsdk_cpp/','C++'))]]);
  if(key==='csharp')return make(dotnet,[['visual-studio-rf62x-sdk','Консольное приложение x64',p(csLib)+code('cs',init.cs[3])+groups('cs')]]);
  if(key==='python')return make(python,[['visual-studio-code-rf62x-sdk','Проверка подключения',p('Сохраните код в check.py и выполните python check.py. Программа выводит версию библиотеки и сведения о найденных устройствах.')+code('py',pyStart)+groups('py')]]);
  return make('Для создания приложения используйте пакет своего языка из '+release+'.',[['files','Состав проекта',p(native)+p(csLib)+p(python)]]);
 }
 if(doc.key.includes('sdk_compilation')){
  if(key.endsWith('csharp'))return make(dotnet,[['visual-studio','MSBuild',p('Выполните из корня SDK в Developer PowerShell для VS 2022:')+code('plain','msbuild RF62X-Wrappers/CSharp/RF62X-SDK/RF62X-SDK.csproj /p:Configuration=Release /p:Platform=x64 /p:TargetFrameworkVersion=v4.8.1')],['id2','Запуск',p(csLib)+p('Сборка проекта C# сама по себе не создаёт нативную библиотеку. Возьмите её из пакета той же версии.') ]]);
  return make('Команды выполняются из корня SDK после '+link('/ru/1.getting_started/4.loading_sdk/#git','загрузки подмодулей')+'.',comp(key==='RF62XCore'?'core':key.endsWith('cpp')?'cpp':'c'));
 }
 if(key==='rf62Xcore')return make('Ядро RF62X-Core 2.29.1 написано на C99. При использовании готовой обёртки она сама регистрирует платформенные функции.',[
  ['init-platform-dependent-methods','Инициализация',code('c','void init_platform_dependent_methods(\n    memory_platform_dependent_methods_t* memory_methods,\n    iostream_platform_dependent_methods_t* iostream_methods,\n    network_platform_dependent_methods_t* network_methods,\n    network_platform_dependent_settings_t* adapter_settings);\nrfChar* core_version();')+p(link(core+'rf62X_core.h','Заголовок ядра')+' · '+link(src+'RF62X-Wrappers/C/src/rf62Xcore.c','Реализация для обёртки C'))],
  ['methods','Работа со сканером',p(link(api('c'),'Сигнатуры и последовательность вызовов на C')+' · '+link(file.c,'rf62X_sdk.h'))]]);
 const k=Object.keys(paths).find(x=>doc.key.includes('/rf62Xsdk_'+paths[x]+'/')||key==='rf62Xsdk_'+paths[x]);
 if(k&&doc.key.includes('/tutorial/'))return make('RF62X Smart · '+release+'. '+link(api(k),'Справочник '+names[k])+'.',tutorial(k));
 if(k&&key==='_index')return overview(k,make);
 if(k&&key==='profile2d'){
  const m=methods[k][2];
  const path={c:core+'rf62X_types.h',cpp:src+'RF62X-Wrappers/Cpp/src/rf62Xtypes.h',cs:src+'RF62X-Wrappers/CSharp/RF62X-SDK/RF62X-TYPES.cs',py:file.py}[k];
  return profilePage(k,make,link(api(k)+'#'+slug(m),m+'()'),link(demos(k)+'#'+({cs:'how-to-use-rf62x-sdk-csharp-get-profile',py:'how-to-use-rf62x-sdk-python-get-profile'}[k]||'id1'),'Пример получения профиля'),link(path,'Определения типов SDK 2.29.1'),related(k,code,true));
 }
 if(k&&key==='types')return make('Методы объектов, полученных через '+link(api(k),'интерфейс сканера')+'. Методы профиля приведены в разделе '+link(profileUrl(k),profileName[k])+'.',related(k,code,false));
 if(k&&key==='init_sdk')return make('Инициализируйте библиотеку один раз до поиска устройств. '+link(api(k),'Справочник Smart'),lifecycle(k,code,init[k][3]));
 if(k&&(key==='rf627smart'||key==='rf62Xsdk_python'||key==='rf627old'&&k!=='py')){
  const old=key==='rf627old';
  const context={c:'device — указатель на выбранный сканер. Перед поиском настройте сетевой адаптер.',cpp:'scanner — указатель на объект '+(old?'rf627old':'rf627smart')+'. Используется пространство имён SDK::SCANNERS::RF62X.',cs:'scanner — экземпляр RF62X.'+(old?'RF627old':'RF627smart')+'. Используется пространство имён SDK.SCANNERS.',py:'Используется import PYSDK_SMART as sdk. scanner — элемент списка sdk.search().'};
  const lead='RF62X-SDK 2.29.1 · '+link(file[k],'Исходный интерфейс')+' · '+link(api(k).split('/').slice(0,-2).join('/')+'/init_sdk/','Инициализация')+(old?'':' · '+link(demos(k),'Полные примеры'))+'.</p><p>'+context[k]+' В примерах показаны фрагменты программы. Входные данные для конкретного устройства задаёт приложение.';
  return make(lead,reference(k,code,profileUrl(k),old));
 }
 const note=key==='additional_info'?'Приведённые таблицы и команды относятся к отдельным версиям прошивки. Для подключённого устройства проверьте доступные параметры, типы и права через read_params.':k?'Архивный интерфейс RF627. Для Smart см. '+link(api(k),'актуальный справочник '+names[k])+'.':'Архивный пример. В выпуск 2.29.1 отдельный пакет для этой среды не входит.';
 return {...doc,body:p(note)+doc.body};
}
