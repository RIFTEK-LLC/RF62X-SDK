import extra from './interfaces-2.29.1.json';
import snapshot from './sdk-2.29.1.json';

const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const nameOf=s=>s.split('(')[0].split(' ').pop();
const anchor=s=>s.toLowerCase().replaceAll('_','-');
const argsOf=s=>s.slice(s.indexOf('(')+1,s.lastIndexOf(')')).split(',').map(x=>x.trim()).filter(Boolean);
const argName=s=>s.split('=')[0].trim().split(/[ *&]+/).filter(Boolean).pop();
const param={
 device:'Указатель на выбранный сканер из вектора результатов поиска.',
 scanner:'Сканер из списка, полученного через search().',
 list:'Инициализированный вектор. Функция добавляет в него найденные устройства.',
 type:'Семейство устройства: kRF627_SMART или kRF627_OLD.',
 subnet_mask:'Маска локальной подсети в порядке байтов хоста.',
 host_ip_addr:'IPv4-адрес адаптера в порядке байтов хоста.',
 timeout:'Время ожидания ответа, мс.',
 only_available_result:'true — только доступные устройства; false — также ранее обнаруженные объекты, сохранившиеся в кэше. Перед использованием проверьте is_available().',
 scanner_ip:'IPv4-адрес искомого сканера.',ip:'IPv4-адрес сканера в виде строки.',
 host_ip:'IPv4-адрес локального сетевого адаптера.',mask:'Маска подсети адаптера в виде строки, например 255.255.255.0.',
 zero_points:'true — оставить точки с нулевым значением Z; false — исключить их из метрического профиля.',
 realtime:'true — переоткрыть сокет потока перед приёмом, отбросив накопленные пакеты. false — читать из текущей очереди.',
 confirm_enabled:'Запрашивать подтверждение доставки при получении кадра.',
 waiting_time:'Интервал ожидания ответа в миллисекундах.',
 profile:'Полученный от SDK профиль. После освобождения указатель недействителен.',
 profile2D:'Указатель на профиль Smart с заполненными данными.',
 step_size:'Приращение координаты Y на единицу счётчика.',k:'Коэффициент при X в формуле Y = k × X + step_size × счётчик.',
 count_type:'Счётчик для координаты Y: kSTEP, kMEASURE или kPACKET.',
 param_name:'Имя параметра из описания сканера.',nameKey:'Точное имя параметра, включая префикс user_ или fact_.',
 parameter_str_or_int:'Строковое имя. Несмотря на название аргумента, число передать нельзя: вызывается encode().',
 param:'Параметр с подготовленным значением. Объект должен соответствовать типу из описания устройства.',
 name:'Имя изменяемого параметра.',value:'Значение в типе параметра. Для чисел учитывайте разрядность и знак.',
 p:'Словарь из get_param с изменённым value либо строковое имя при передаче new_value.',
 new_value:'При передаче имени — новое значение или ключ перечисления. None означает передачу словаря.',
 key:'Символьный ключ перечисления, не отображаемая подпись.',
 index:'Индекс первого профиля, начиная с нуля.',count:'Число запрашиваемых профилей.',
 count_of_profiles:'Число профилей для записи или захвата.',countOfProfiles:'Количество профилей для записи или захвата.',
 dump:'Массив для count указателей на профили, выделенный вызывающей стороной.',
 dump_size:'Выходной параметр: фактическое число полученных профилей.',dump_unit_size:'Размер записи из параметра fact_dump_unitSize, в байтах.',
 token:'Выходной параметр: токен устройства.',token_size:'Размер полученного токена в байтах.',key_size:'Длина ключа в байтах.',
 table:'Таблица соответствующего типа, подготовленная для выбранного сканера.',
 bytes:'Буфер с сериализованными данными SDK.',data_size:'Число байт во входном буфере.',
 cmd_name:'Имя команды по протоколу устройства.',command_name:'Код команды RF627old.',command:'Структура с именем команды и её аргументами.',
 iface_name:'Имя периферийного интерфейса из конфигурации устройства.',
 in:'Передаваемые байты.',in_size:'Размер передаваемых данных в байтах.',out:'Выходной буфер ответа.',out_size:'Фактический размер ответа в байтах.',
 inData:'Список байтов запроса или null для команды без данных.',outData:'Инициализированный пустой список. Ответ добавляется в него по ссылке.',
 dataType:'Формат входных данных по спецификации команды.',data_type:'Формат полезной нагрузки, например blob.',
 firmware:'Выходной вектор для образа прошивки.',crc_enabled:'Включить контрольную сумму.',confirm_enabled_cmd:'Включить подтверждение доставки.',one_answ:'Ограничиться одним ответом.',resends_count:'Число повторных отправок.',
 profileCounter:'Новое значение счётчика профилей.',packetCounter:'Новое значение счётчика пакетов.'
};
const semantics={
 init:['Инициализирует библиотеку и сетевые ресурсы процесса. Вызывайте один раз до поиска устройств.','Инициализация SDK'],
 cleanup:['Освобождает сетевые ресурсы SDK. Сначала остановите чтение, отключите устройства и завершите рабочие потоки.','Завершение работы'],
 version:['Возвращает версию загруженной библиотеки. Версию прошивки получают из сведений о сканере.','Версия библиотеки'],
 search:['Ищет сканеры выбранного семейства на доступных сетевых интерфейсах.','Поиск устройств'],
 ip:['Ищет один сканер по указанному IPv4-адресу через выбранный сетевой адаптер.','Поиск по IP'],
 adapter:['Выбирает локальный интерфейс для последующего поиска. Повторяйте настройку перед поиском на другом адаптере.','Выбор интерфейса'],
 info:['Читает сведения об устройстве из приветственного пакета Hello, полученного при поиске. Повторного запроса к сканеру нет.','Сведения о сканере'],
 connect:['Открывает соединение с выбранным устройством для обмена командами и данными.','Подключение'],
 disconnect:['Закрывает соединение. Сам объект сканера остаётся доступен для следующего подключения.','Отключение'],
 connected:['Читает локальный признак подключения без сетевого запроса.','Состояние подключения'],
 check:['Проверяет связь со сканером запросом по сервисному протоколу.','Проверка связи'],
 available:['Возвращает сохранённый признак доступности после поиска или проверки связи. Новый запрос не отправляет.','Доступность'],
 release:['Освобождает внутренние ресурсы сканера. Не удаляет элемент из пользовательского вектора.','Освобождение устройства'],
 profile:['Читает один профиль из потока. В зависимости от формата содержит пиксельные отсчёты или пары координат X и Z.','Получение профиля'],
 profile3:['Строит 3D-профиль из сечения RF627old и выбранного счётчика. Для Smart эта ветвь не реализована.','Построение 3D-профиля'],
 freeProfile:['Освобождает массивы данных и сам объект профиля. Не вызывайте повторно для того же адреса.','Освобождение профиля'],
 frame:['Запрашивает изображение матрицы. Кадр содержит пиксели изображения, а не координаты профиля.','Получение кадра'],
 read:['Заново загружает параметры устройства и заменяет локальный список. Неотправленные изменения будут потеряны.','Чтение параметров'],
 get:['Ищет параметр по имени в уже прочитанном списке. Обмена с устройством нет.','Поиск параметра'],
 set:['Подготавливает локальное изменение. Для передачи на сканер нужен отдельный вызов записи.','Изменение параметра'],
 enum:['Находит числовое значение uint32_t по ключу перечисления и подготавливает его к записи. До вызова проверьте наличие параметра и ключа.','Значение по ключу'],
 freeParam:['Освобождает отдельно созданный объект параметра. Не применяйте к указателю из get_parameter: он принадлежит списку сканера.','Освобождение параметра'],
 write:['Отправляет изменённые параметры на устройство. Не сохраняет их в энергонезависимой памяти.','Запись параметров'],
 save:['Просит устройство сохранить текущие настройки в энергонезависимой памяти. Сначала запишите и проверьте изменения.','Сохранение настроек'],
 restore:['Запрашивает восстановление настроек из резервного набора устройства. После выполнения перечитайте параметры.','Восстановление настроек'],
 start:['Задаёт user_dump_capacity, включает user_dump_enabled и вызывает запись параметров. При этом могут отправиться и другие изменения.','Начало записи'],
 stop:['Отключает user_dump_enabled и запрашивает запись параметров. Для проверки перечитайте user_dump_enabled и user_dump_size.','Остановка записи'],
 dump:['Читает диапазон профилей из памяти сканера. Не запускает запись. Перед чтением обновите параметры и проверьте размер дампа.','Чтение дампа'],
 capture:['Посылает команду программного запуска измерений. Сами профили нужно получить из потока отдельными вызовами.','Запуск измерений'],
 token:['Запрашивает токен авторизации устройства. Токен не является ключом доступа.','Получение токена'],
 auth:['Передаёт полученный для этого устройства ключ авторизации.','Передача ключа'],
 reboot:['Отправляет запрос перезагрузки устройства. Для продолжения работы заново найдите и подключите сканер.','Перезагрузка устройства'],
 sensor:['Запрашивает перезапуск датчика сканера, а не перезагрузку всей системы.','Перезапуск датчика'],
 send:['Передаёт байты через периферийный интерфейс сканера.','Передача данных'],
 receive:['Запрашивает данные, полученные периферийным интерфейсом сканера.','Приём данных'],
 custom:['Передаёт команду с заданной полезной нагрузкой. Формат ответа определяет команда: успешный обмен ещё не означает выполнения операции.','Пользовательская команда'],
 add:['Задаёт параметры транспорта для команды с указанным именем. Саму команду не отправляет.','Параметры обмена'],
 remove:['Удаляет пользовательские настройки обмена для одной команды.','Сброс настроек обмена'],
 fw:['Считывает образ прошивки со сканера в память приложения. Не устанавливает обновление.','Получение образа'],
 cmd:['Передаёт команду RF627old. Список поддерживаемых команд ограничен реализацией send_command2.','Команда RF627old'],
 counters:['Устанавливает значения счётчиков профилей и пакетов RF627old через CID_PROFILE_SET_COUNTERS.','Установка счётчиков']
};

const mapping={
 c:'adapter search ip info connect check disconnect release profile encodeProfile decodeProfile capture freeProfile profile3 frame read write save restore get set freeParam variadic dump token auth createCal readCal decodeCal encodeCal writeCal getCal setCal saveCal createApprox readApprox decodeApprox encodeApprox writeApprox getApprox setApprox saveApprox reboot sensor send receive fw add custom remove cmd1 cmd',
 cpp:'search ip info connect connected disconnect check available profile frame read write save restore get set set enum start stop dump capture token auth createCal readCal writeCal saveCal getCal setCal createApprox readApprox writeApprox saveApprox getApprox setApprox reboot sensor send send receive custom add remove fw',
 cs:'init version cleanup search info connect check disconnect profile frame read write save restore get set set start stop dump capture custom reboot',
 py:'init cleanup version read write save get set connect disconnect search info start dump frame profile'
};
const groups=[
 ['Поиск и подключение','adapter search ip info connect connected available check disconnect release'],
 ['Профили и кадры','profile freeProfile profile3 encodeProfile decodeProfile frame'],
 ['Параметры','read get set enum variadic freeParam write save restore'],
 ['Запись и чтение дампа','start stop dump capture'],
 ['Калибровка','createCal readCal getCal setCal encodeCal decodeCal writeCal saveCal'],
 ['Аппроксимация','createApprox readApprox getApprox setApprox encodeApprox decodeApprox writeApprox saveApprox'],
 ['Команды и периферия','custom add remove send receive cmd1 cmd counters'],
 ['Сервисные операции','token auth reboot sensor fw']
];
for(const [suffix,title] of [['Cal','калибровочную таблицу'],['Approx','таблицу аппроксимации версии 6']]){
 for(const [verb,action] of Object.entries({create:'Создаёт',read:'Загружает',get:'Возвращает',set:'Устанавливает',write:'Передаёт',save:'Сохраняет'})){
  const where={create:'в памяти SDK',read:'из сканера в SDK',get:'из памяти SDK без повторного запроса',set:'в локальной памяти SDK без записи на устройство',write:'из SDK в сканер',save:'в энергонезависимой памяти сканера'}[verb];
  semantics[verb+suffix]=[action+' '+title+' '+where+'.'];
 }
}
for(const [suffix,title] of [['Cal','калибровочную таблицу'],['Approx','таблицу аппроксимации'],['Profile','профиль Smart']]){
 semantics['encode'+suffix]=['Преобразует '+title+' в последовательность байтов для сохранения.'];
 semantics['decode'+suffix]=['Восстанавливает '+title+' из буфера SDK. Передавайте полную запись в соответствующем формате.'];
}
semantics.cmd1=['Передаёт RF627old команду CID_PROFILE_SET_COUNTERS с двумя аргументами rfUint32 через va_list.'];
semantics.variadic=['Изменяет параметр RF627old по имени, используя подготовленный список аргументов va_list.'];
function explain(k,id,s,old){
 const c=k==='c', cpp=k==='cpp', cs=k==='cs', py=k==='py';
 const protocol={c:'Используйте kSERVICE.',cpp:'SERVICE — сервисный протокол. CURRENT выбирает текущий протокол сканера.',cs:'Для этого вызова используйте RF62X.PROTOCOL_TYPES.SERVICE.',py:'Сервисный протокол sdk.kSERVICE.'}[k];
 const args={...param,protocol};
 const none=py?'None':cpp?'nullptr':cs?'null':'NULL';
 let ret=py?'Ненулевой результат при успехе, иначе 0 или False.':c?'Для поддерживаемого устройства и kSERVICE: ненулевой код при успехе, 0 при ошибке.':'true при успехе, false при ошибке.';
 let note='',desc=semantics[id][0];
 if(id==='init')ret=py?'None. Результат core_init не передаётся вызывающему коду.':c?'В этой реализации core_init возвращает TRUE.':ret;
 if(id==='cleanup'||s.startsWith('void '))ret=py?'None.':'Нет.';
 if(id==='version')ret=py?'Строковый объект ctypes String. Для вывода используйте print.':'Строка версии SDK.'+(c?' Не освобождайте её.':'');
 if(id==='adapter')note='Укажите адрес и маску одного адаптера. Настройка общая для следующих вызовов поиска.';
 if(id==='search'||id==='ip'){
  if(id==='search'&&c)desc='Выполняет поиск на интерфейсе, заданном set_platform_adapter_settings. Обход адаптеров организует приложение.';
  args.timeout=id==='ip'?'Время ожидания устройства, мс.':'Время поиска на каждом интерфейсе, мс. Общая длительность зависит от числа интерфейсов.';
  args.protocol=cpp?'Для поиска задайте PROTOCOLS::SERVICE.':protocol;
  ret=c?'0 при штатном завершении поиска, не число устройств. Сравните vector_count(list) до и после вызова.':id==='ip'?'Указатель на найденный сканер или nullptr, если адрес не найден.':cpp?'Вектор указателей на сканеры. Если совпадений нет, вектор пуст.':'Список обнаруженных сканеров. Если ответов нет, список пуст.';
  if(c&&id==='ip')args.type='kRF627_SMART. Ветка RF627old не выполняет поиск по IP.';
  if(cpp&&id==='search')note='До sdk_init() вызов выбрасывает std::runtime_error. Объекты сопоставляются по серийному номеру.';
  if(cs&&old)note='Тайм-аут в реализации RF627old фиксирован: 1000 мс на интерфейс.';
 }
 if(id==='info')ret=c?'Структура hello_information. Проверяйте вложенный указатель выбранного семейства.':cpp?'Указатель на hello_info. Для неподдерживаемого протокола — nullptr.':cs?'Объект RF62X.HelloInfo. Используйте SERVICE для получения заполненных данных.':'Словарь со сведениями из Hello-пакета.';
 if(id==='connect'){
  if(c&&!old)note='Для Smart ядро делает до трёх попыток установления соединения.';
  if(cpp||cs&&!old)note='При новом подключении автоматически запускается чтение параметров. Его результат не влияет на возвращаемый признак подключения.';
  if(py){args.protocol='Протокол последующего чтения параметров. Подключение всегда использует kSERVICE.';ret='При успешном подключении возвращается результат read_params. Отрицательный результат может означать и ошибку чтения.';}
 }
 if(id==='connected'||id==='available')ret=id==='connected'?'true, если объект считает соединение открытым; иначе false.':'true, если сканер помечен как доступный; иначе false.';
 if(id==='check')ret='При наличии ответа — true (1), при отсутствии связи — false (0).'+(!c?' Без установленного соединения возвращается false.':'');
 if(id==='release')note='Сначала отключите устройство. free_scanner не освобождает внешнюю структуру scanner_base_t.';
 if(id==='profile'||id==='frame'){
  ret=c?'Проверьте внешний указатель и вложенное поле '+(id==='profile'?(old?'rf627old_profile2D':'rf627smart_profile2D'):'rf627smart_frame')+': при ошибке внутренний указатель может быть NULL.':(py?'Словарь':id==='profile'?'Объект профиля':'Объект кадра')+' или '+none+' при отсутствии данных.';
  if(py&&id==='frame'){ret='В 2.29.1 вызов завершается ошибкой TypeError до получения кадра.';note='Внутренний вызов передаёт два аргумента, а ctypes ожидает четыре. Пример показывает диагностику, а не успешное чтение.';}
  if(py&&id==='profile')args.protocol='Поддерживается только kSERVICE. При другом значении возвращается None.';
 }
 if(id==='profile3')ret='Указатель на rf627_profile3D_t. Проверяйте также поле rf627_profile3D.';
 if(id==='get')ret=(c?'Заимствованный указатель на параметр. Недействителен после обновления списка':py?'Словарь с описанием и значением':cs?'Объект Parameter<T> соответствующего типа':'Указатель на объект param')+'. Если параметр не найден — '+none+'.';
 if(id==='read')note=old?'В ядре результат чтения пользовательских параметров заменяется результатом чтения заводских. Проверяйте нужный параметр отдельно.':py?'Сначала проверяется соединение. Тайм-аут применяется и к проверке, и к чтению.':'После обновления списка заново получите параметры по имени.';
 if(id==='set'||id==='enum'){
  if(py)note='Обработка значений в set_param реализована для числовых скаляров. Не используйте эту функцию для переноса всех типов данных.';
  if(cpp||cs)ret='true означает, что обёртка подготовила параметр и вызвала set_parameter. Результат самого set_parameter не проверяется. При отказе подготовки возможен false.';
  if(id==='enum'||cpp&&old&&s.includes('typename'))note='В реализации нет проверки пустого указателя после get_param. Не передавайте неизвестное имя.';
 }
 if(id==='variadic'){args.count='Количество передаваемых значений.';args.value='Инициализированный va_list с аргументами типа параметра.';}
 if(id==='write')ret='В ветви SERVICE ядро возвращает TRUE после вызова записи, не проверяя её результат. Для подтверждения перечитайте параметр и сравните его значение.';
 if(id==='start')note='Положительный статус не подтверждает начало записи: перечитайте user_dump_enabled.';
 if(id==='stop'){
  args.count_of_profiles=args.countOfProfiles='Выходной аргумент для числа записанных профилей. Ограничения версии 2.29.1 указаны ниже.';
  ret=cpp?'При отключённом сканере также возможен true. В выходной аргумент попадает значение user_dump_enabled вместо user_dump_size.':'В 2.29.1 метод всегда возвращает false, даже если команда была отправлена. Значение ref может быть взято из кэша.';
 }
 if(id==='dump'){
  if(!c)ret='Коллекция полученных профилей. Пустая коллекция также возможна при ошибке или отсутствии fact_dump_unitSize.';
  if(py)args.protocol='Аргумент есть в сигнатуре, но запрос всегда использует kSERVICE.';
  if(cpp||cs)note='Если запись не содержит профиля Smart, реализация выбрасывает '+(cs?'Exception.':'строковый литерал (const char*).');
 }
 if(id==='auth')args.key='Ключ авторизации, выданный для этого устройства.';
 if(id==='custom')args.name='Имя команды по протоколу сканера.';
 if(id==='receive')args.count='Сколько байт запросить у периферии.';
 if(id==='send'&&cpp&&!s.includes('& out'))note='Ответ не возвращается приложению. Используйте вторую перегрузку для чтения ответа.';
 if(id==='cmd'&&cpp)args.out='Вектор для ответа. Полученные байты добавляются в конец.';
 if(id==='cmd1'||id==='cmd')ret='Статус обработчика команды. Для неизвестного имени ядро также может вернуть 1, поэтому это не универсальное подтверждение.';
 if(id.startsWith('encode')){args.bytes='Адрес выходного указателя на байты. Освободите полученный буфер через platform_free.';args.data_size='Выходной размер буфера в байтах.';}
 if(id==='decodeProfile'){args.profile2D='Выделенная и обнулённая структура для результата.';ret='Число обработанных байт. Нулевой результат не обозначает готовый профиль.';}
 if(id==='decodeCal')ret='Указатель на восстановленную таблицу. Проверяйте результат и вложенные данные.';
 if(id==='decodeApprox'){args.table='Выходная структура с заданной версией 6 и подготовленной table_v6.';ret='TRUE не гарантирует целостность: в 2.29.1 данные Z записываются в поле poly_coef_x. Не применяйте результат для настройки сканера.';}
 if(id==='getCal'||id==='getApprox'){
  ret='Указатель на таблицу или '+none+' при отсутствии результата.'+(c&&id==='getCal'?' Проверьте также rf627smart_calib_table.':'');
  args.timeout='Не используется при чтении локальной таблицы.';if(c&&id==='getApprox')args.protocol='При получении локальной таблицы не используется.';
 }
 if(cpp&&id==='readCal')ret='Для подключённого сканера в режиме SERVICE метод возвращает true независимо от результата чтения. Проверьте содержимое таблицы до использования.';
 if(id==='set'&&s.includes('typename'))desc+=' Тип T должен точно соответствовать типу параметра сканера.';
 if(id==='write'&&cpp)note='Если соединение не установлено, Smart возвращает false до вызова ядра.';
 if(id==='custom'&&cs)note='Заполняйте новый список ответа при каждом вызове. Для имени и типа укажите завершающий нулевой символ.';
 if(id==='set'&&c)note='Изменяется список параметров сканера в SDK, а не настройки устройства.';
 if(id==='start'||id==='capture')args.count_of_profiles=id==='start'?'Значение user_dump_capacity. Выберите допустимую ёмкость по описанию параметра.':'Число запрашиваемых измерений.';
 return {args,ret,note,desc};
}

const pyExamples={
 search:'devices = sdk.search(500)\nprint(len(devices))',
 info:'info = sdk.get_info(scanner)\nif info:\n    print(info["fact_general_serial"])',
 connect:'try:\n    if sdk.connect(scanner):\n        print("Параметры прочитаны")\nfinally:\n    sdk.disconnect(scanner)',
 disconnect:'sdk.disconnect(scanner)',
 read:'if sdk.read_params(scanner, timeout=3000):\n    print(sdk.get_param(scanner, "fact_general_serial"))',
 get:'item = sdk.get_param(scanner, "fact_general_serial")\nif item is not None:\n    print(item["value"])',
 set:'item = sdk.get_param(scanner, "user_sensor_framerate")\nif item and item["type"] == "uint32_t":\n    # Новое значение заранее проверено по диапазону\n    ok = sdk.set_param(scanner, item["name"], new_rate)',
 write:'if sdk.write_params(scanner) and sdk.read_params(scanner):\n    print(sdk.get_param(scanner, "user_sensor_framerate"))',
 save:'if settings_verified:\n    print(sdk.save_params(scanner))',
 start:'if sdk.start_dump_recording(scanner, 100) and sdk.read_params(scanner):\n    print(sdk.get_param(scanner, "user_dump_enabled"))',
 dump:'profiles = sdk.get_dumps_profiles(scanner, 0, 10)\nprint(len(profiles))',
 frame:'try:\n    frame = sdk.get_frame(scanner)\nexcept TypeError as error:\n    print("Ошибка вызова нативной функции:", error)',
 profile:'profile = sdk.get_profile2D(scanner, zero_points=False)\nif profile:\n    print(profile["header"]["measure_count"])'
};
const cExamples={
 adapter:'set_platform_adapter_settings(0xffffff00u, 0xc0a8010au);',
 info:'hello_information info = get_info_about_scanner(device, kSERVICE);',
 release:'disconnect_from_scanner(device, kSERVICE);\nfree_scanner(device);',
 profile3:'rf627_profile3D_t *profile = get_profile3D_from_scanner(\n    device, 0.1f, 0.0f, kMEASURE, 1, kSERVICE);',
 freeProfile:'free_profile2D(profile);\nprofile = NULL;',
 frame:'rf627_frame_t *frame = get_frame_from_scanner(device, 0, 3000, kSERVICE);\nif (frame) {\n    if (frame->rf627smart_frame) {\n        printf("%u", (unsigned)frame->rf627smart_frame->data_size);\n        platform_free(frame->rf627smart_frame->data);\n        platform_free(frame->rf627smart_frame);\n    }\n    platform_free(frame);\n}',
 get:'parameter_t *p = get_parameter(device, "user_general_deviceName");\nif (p) puts(p->base.type);',
 set:'if (param && set_parameter(device, param)) {\n    // Изменение пока локальное\n    puts(param->base.name);\n}',
 freeParam:'free_parameter(param, device->type);\nparam = NULL;',
 variadic:'rfUint8 status = set_parameter_by_name(device, param_name, count, value);',
 write:'write_params_to_scanner(device, 1000, kSERVICE);\nif (read_params_from_scanner(device, 1000, kSERVICE)) {\n    parameter_t *actual = get_parameter(device, "user_general_deviceName");\n    if (actual) puts(actual->base.name);\n}',
 dump:'rf627_profile2D_t *dump[10] = {0};\nuint32_t used = 0;\nif (get_dumps_profiles_from_scanner(device, 0, 10, 10000,\n        kSERVICE, dump, &used, dump_unit_size)) {\n    for (uint32_t i = 0; i < used; ++i) {\n        // Обработайте профиль до освобождения\n        free_profile2D(dump[i]);\n    }\n}',
 token:'char *token = NULL;\nuint32_t size = 0;\nif (get_authorization_token_from_scanner(device, &token, &size, 3000, kSERVICE)) {\n    // Используйте токен без вывода в журнал\n    platform_free(token);\n}',
 decodeProfile:'rf627_profile2D_t *p = platform_calloc(1, sizeof(*p));\nif (p) {\n    uint32_t used = convert_profile2D_from_bytes(p, bytes, data_size);\n    printf("%u", (unsigned)used);\n    free_profile2D(p);\n}',
 decodeCal:'rf627_calib_table_t *result = convert_calibration_table_from_bytes(bytes, data_size);',
 cmd1:'rfUint8 status = send_command(device, command);',
 cmd:'rfUint8 status = send_command2(device, command);'
};
function example(k,id,s,old){
 const m=nameOf(s), py=k==='py', c=k==='c', cpp=k==='cpp', cs=k==='cs';
 const args=argsOf(s).map(argName);
 const prefix=py?'# ':'// ';
 const hint={
  search:'Отводим по 500 мс на интерфейс',ip:'Замените адреса значениями своей сети',adapter:'Адаптер 192.168.1.10, маска 255.255.255.0',
  get:'Параметры уже прочитаны',set:'Используйте доступный для записи параметр подходящего типа',enum:'Параметр и ключ проверены по описанию устройства',
  profile:'Прочитаем номер измерения из следующего профиля',frame:'Получение кадра после подключения',
  check:'Проверим ответ устройства, а не локальный флаг',disconnect:'Чтение профилей уже остановлено',
  start:'Запуск изменит состояние записи на сканере',stop:'Проверяем фактический размер после остановки',
  dump:'Запрашиваем до десяти профилей с начала дампа',cmd1:'command содержит подготовленный va_list',cmd:'Передайте подготовленную команду RF627old',
  variadic:'Внутри функции с заранее созданным va_list',decodeApprox:'Диагностика: не записывайте результат на устройство',
  save:'Выполняйте только после проверки записанных значений',restore:'Внимание: текущая конфигурация изменится',
  custom:'Формат ответа определяется командой',send:'Параметры интерфейса и пакет подготовлены приложением'
 }[id]||semantics[id][1]||semantics[id][0];
 const comment=prefix+(cs&&old&&id==='search'?'Поиск RF627old с фиксированным тайм-аутом':hint)+'\n';
 if(py)return comment+pyExamples[id];
 if(c){
  const type=old?'kRF627_OLD':'kRF627_SMART';
  if(cExamples[id])return comment+cExamples[id];
  if(id==='search'||id==='ip')return comment+'vector_t *list = NULL;\nvector_init(&list);\n'+(id==='ip'?'char ip[] = "192.168.1.30";\n':'')+m+'(list, '+type+', '+(id==='ip'?'ip, ':'')+'500, kSERVICE);\nprintf("%u", (unsigned)vector_count(list));';
  if(id==='profile')return comment+'rf627_profile2D_t *p = get_profile2D_from_scanner(device, 1, 1, kSERVICE);\nif (p && p->'+(old?'rf627old':'rf627smart')+'_profile2D)\n    printf("%u", (unsigned)p->'+(old?'rf627old':'rf627smart')+'_profile2D->header.measure_count);\nfree_profile2D(p);';
  const values={protocol:'kSERVICE',timeout:'3000',count:id==='receive'?'128':'1',waiting_time:'500',resends_count:'2',crc_enabled:'1',one_answ:'1',confirm_enabled:'1',out:'&reply',out_size:'&size'};
  if(id.startsWith('encode'))return comment+'char *bytes = NULL;\nuint32_t size = 0;\nif ('+m+'('+args[0]+', &bytes, &size)) {\n    printf("%u", (unsigned)size);\n    platform_free(bytes);\n}';
  if(id==='custom')Object.assign(values,{cmd_name:'"GET_PARAMS_DESCRIPTION"',data_type:'"blob"',in:'NULL',in_size:'0'});
  const call=m+'('+args.map(x=>values[x]||x).join(', ')+')';
  if(args.includes('out'))return comment+'char *reply = NULL;\nuint32_t size = 0;\nif ('+call+')\n    printf("%u", (unsigned)size);\nplatform_free(reply);';
  if(id==='getCal'||id==='getApprox')return comment+s.split(' ')[0]+' result = '+call+';';
  return comment+'rfUint8 status = '+call+';';
 }
 const obj=cpp?'scanner->':'scanner.';
 const cls=cpp?(old?'rf627old::':'rf627smart::'):(old?'RF62X.RF627old.':'RF62X.RF627smart.');
 if(id==='search')return comment+(cpp?'auto devices = '+cls+'search(500);\nfor (const auto& device : devices) {\n    if (auto info = device->get_info())\n        std::cout << info->serial_number() << std::endl;\n}':'var devices = '+cls+'Search('+(old?'':'500')+');\nConsole.WriteLine(devices.Count);');
 if(id==='ip')return comment+'auto scanner = rf627smart::search(\n    "192.168.1.30", "192.168.1.10", "255.255.255.0", 500);\nif (scanner) std::cout << "Сканер найден";';
 if(id==='profile')return comment+(cpp?'if (auto p = scanner->get_profile2D(true, true))\n    std::cout << p->getHeader().measure_count;':'var p = scanner.GetProfile(true, true);\nif (p?.header != null) Console.WriteLine(p.header.measure_count);');
 if(id==='info')return comment+(cpp?'if (auto info = scanner->get_info())\n    std::cout << info->ip_address();':'var info = scanner.GetInfo();\nConsole.WriteLine(info.serial_number);');
 if(id==='stop')return comment+(cpp?'uint32_t n = 0;\nscanner->stop_dump_recording(n);\nif (scanner->read_params()) {\n    auto size = scanner->get_param("user_dump_size");\n    if (size && size->getType() == "uint32_t")\n        n = size->getValue<uint32_t>();\n}':'uint n = 0;\nscanner.StopDumpRecording(ref n);\nif (scanner.ReadParams()) {\n    var size = scanner.GetParam("user_dump_size");\n    if (size != null) Console.WriteLine(size.GetValue());\n}');
 if(id==='custom')return comment+(cpp?'std::vector<unsigned char> reply;\nif (scanner->send_custom_command("GET_PARAMS_DESCRIPTION", reply))\n    std::cout << reply.size();':'var reply = new List<byte>();\nif (scanner.SendCustomCommand("GET_PARAMS_DESCRIPTION\\0", ref reply))\n    Console.WriteLine(reply.Count);');
 if(id==='set'&&args.length===2)return comment+(cpp?'auto item = scanner->get_param(name);\nif (item && item->getType() == "uint32_t") {\n    bool staged = scanner->set_param<uint32_t>(name, newValue);\n}':'var item = scanner.GetParam(name);\nif (item != null && item.type == "uint32_t") {\n    bool staged = scanner.SetParam(name, (uint)newValue);\n}');
 if(id==='set')return comment+'if (param != '+(cpp?'nullptr':'null')+') {\n    bool staged = '+obj+m+'(param);\n}';
 if(id==='write')return comment+(cpp?'if (scanner->write_params() && scanner->read_params()) {\n    auto actual = scanner->get_param("user_general_deviceName");\n    if (actual) std::cout << actual->getValue<std::string>();\n}':'if (scanner.WriteParams() && scanner.ReadParams()) {\n    var actual = scanner.GetParam("user_general_deviceName");\n    if (actual != null) Console.WriteLine(actual.GetValue());\n}');
 const vals={param_name:'"user_general_deviceName"',nameKey:'"user_general_deviceName"',index:'0',count:id==='receive'?'128':'10',count_of_profiles:id==='start'?'100':'1',countOfProfiles:id==='start'?'100':'1',timeout:id==='check'?'500':'10000',crc_enabled:'true',confirm_enabled:'true',one_answ:'true',waiting_time:'500',resends_count:'2'};
 const outputs={fw:'std::vector<uint8_t> firmware;',token:'std::string token;',send:'std::vector<uint8_t> out;',receive:'std::vector<uint8_t> out;',cmd:'std::vector<uint8_t> out;'};
 let arglist=argsOf(s).filter(x=>!x.includes('=')||['count_of_profiles','timeout'].includes(argName(x))).map(x=>vals[argName(x)]||argName(x));
 const before=outputs[id]&&(args.includes('out')||id==='fw'||id==='token')?outputs[id]+'\n':'';
 const call=obj+m+'('+arglist.join(', ')+')';
 if(id==='dump')return comment+(cpp?'auto profiles = '+call+';\nstd::cout << profiles.size();':'var profiles = '+call+';\nConsole.WriteLine(profiles.Count);');
 return comment+before+(cpp?'auto ':'var ')+'result = '+call+';';
}

const utilities={
 calloc:['Выделяет обнулённый массив.','Адрес выделенной памяти или NULL.'],
 malloc:['Выделяет блок без инициализации содержимого.','Адрес блока или NULL.'],
 realloc:['Меняет размер ранее выделенного блока. При ненулевом размере и ошибке исходный блок остаётся у вызывающей стороны.','Новый адрес либо NULL.'],
 free:['Освобождает память, выделенную совместимым аллокатором.','Нет.'],
 memset:['Заполняет область повторяющимся байтом.','Адрес начала области.'],
 memcpy:['Копирует байты между непересекающимися областями.','Адрес назначения.'],
 memcmp:['Сравнивает заданное число байт.','0 при равенстве, отрицательное или положительное число при различии.'],
 printf:['Печатает строку через printf("%s", msg). Дополнительные аргументы не форматируются.','Число выведенных символов либо отрицательный код ошибки.'],
 create_udp_socket:['Создаёт IPv4-сокет UDP.','Дескриптор в виде void*. Проверяйте системное значение ошибки сокета.'],
 set_broadcast_socket_option:['Разрешает широковещательную отправку.'],
 set_reuseaddr_socket_option:['Включает повторное использование локального адреса.'],
 set_socket_option:['Устанавливает опцию сокета через setsockopt.'],
 set_socket_recv_timeout:['Устанавливает тайм-аут приёма SO_RCVTIMEO.'],
 socket_connect:['Связывает сокет с удалённым узлом.'],
 socket_bind:['Привязывает сокет к локальному адресу и порту.'],
 socket_listen:['Переводит потоковый сокет в режим ожидания входящих соединений. Для UDP не применяется.'],
 socket_accept:['Принимает подключение на слушающем сокете.','Новый дескриптор либо системное значение ошибки.'],
 close_socket:['Закрывает сокет средствами операционной системы.'],
 send_tcp_data:['Передаёт байты через подключённый сокет.','Число переданных байт или отрицательное значение. Возможна частичная передача.'],
 send_udp_data:['Посылает одну датаграмму на адрес и порт назначения.','Число переданных байт либо отрицательное значение.'],
 recv_from:['Читает датаграмму и при наличии обоих указателей заполняет адрес и порт отправителя.','Число полученных байт или −1, если данные не получены.'],
 recv:['Читает данные через recv.','Число полученных байт либо −1 при ошибке или отсутствии данных.']
};
function platform(s){
 const m=nameOf(s), op=m.slice(9);
 const [desc,ret]=utilities[op]||['Преобразует '+(op.endsWith('l')?'32':'16')+'-битное число из '+(op.startsWith('h')?'порядка байтов хоста в сетевой.':'сетевого порядка байтов в порядок хоста.'),'Число после преобразования.'];
 const args={num:op==='calloc'?'Число элементов.':'Количество байт.',size:'Размер в байтах.',ptr:'Исходный блок.',newsize:'Новый размер в байтах.',data:op==='free'?'Освобождаемый блок.':'Данные для отправки.',memptr:'Начало области.',val:'Значение байта.',destination:'Приёмник.',source:'Источник.',ptr1:'Первый блок.',ptr2:'Второй блок.',msg:'Строка с нулевым окончанием.', '...':'Игнорируются.',socket:'Открытый дескриптор сокета.',level:'Уровень опции.',optname:'Код опции.',optval:'Указатель на значение.',optlen:'Размер значения в байтах.',msec:'Тайм-аут приёма, мс.',dst_ip_addr:'Адрес назначения в порядке хоста.',dst_port:'Удалённый порт.',ip_addr:'Локальный адрес в порядке хоста.',port:'Локальный порт.',backlog:'Длина очереди соединений.',srs_ip_addr:'Выходной адрес отправителя.',srs_port:'Выходной порт отправителя.',buf:op.startsWith('recv')?'Буфер приёма.':'Буфер отправки.',len:'Длина буфера в байтах.',dest_ip_addr:'IPv4-адрес назначения в порядке хоста.',dest_port:'Порт назначения.',hostlong:'Число в порядке хоста.',hostshort:'Число в порядке хоста.',netlong:'Число в сетевом порядке.',netshort:'Число в сетевом порядке.'};
 const vals={num:'8',size:'64',newsize:'128',msec:'500',msg:'"RF62X"',hostshort:'5000',hostlong:'1',val:'0',backlog:'8'};
 const call=m+'('+argsOf(s).map(argName).filter(x=>x!=='...').map(x=>vals[x]||x).join(', ')+');';
 return {desc,ret:ret||'Код системного вызова: 0 при успехе, отрицательный при ошибке.',args,sample:'// '+desc+'\n'+(op==='free'?'':s.split(' ')[0]+' result = ')+call+(['malloc','calloc'].includes(op)?'\nplatform_free(result);':'')};
}
const properties={
 hello_info:'имя устройства|серийный номер|IPv4-адрес сканера|MAC-адрес|порт профилей|порт служебных команд|версия прошивки|версия аппаратной части|начало диапазона Z|диапазон измерений Z|ширина по X в начале диапазона|ширина по X в конце диапазона|код продукта',
 frame:'копия данных изображения|размер кадра в байтах|размер пикселя в байтах|ширина кадра|высота кадра|признак активной области ROI|признак включения ROI|положение ROI|размер ROI|ширина матрицы|высота матрицы',
 version:'версия в формате major.minor.patch|числовое представление версии',
 param:'имя параметра|строковый идентификатор типа|режим доступа|единицы измерения|индекс параметра|смещение значения|размер значения в байтах|текущее значение|локальное значение|нижняя граница|верхняя граница|шаг изменения|значение по умолчанию|перечисление допустимых значений',
 ValueEnum:'значение по ключу|подпись по ключу|подпись по значению|ключ по значению|список значений|список ключей|список подписей|тройка из значения, ключа и подписи|все тройки в порядке перечисления',
 calib_table:'таблица из файла|таблица из байтов SDK|идентификатор типа|контрольная сумма CRC16|серийный номер|длина строки данных|ширина таблицы|высота таблицы|множитель ширины|множитель высоты|временная метка|копия данных|массив байтов|массив Z|массив Z|массив X|массив X|массивы Z и X|временная метка|временная метка|запись таблицы в файл|сериализация таблицы',
 ApproxTable_v6:'номер версии таблицы|чтение таблицы из файла|сохранение в файл|загрузка из буфера|сериализованная таблица|серийный номер|ширина|высота|коэффициент масштаба|степень полинома X|степень полинома Z|временная метка|коэффициенты X и их CRC|коэффициенты Z и их CRC|контрольная сумма X|контрольная сумма Z|серийный номер|ширина|высота|коэффициент масштаба|степень полинома X|степень полинома Z|временная метка|коэффициенты X|коэффициенты Z|импорт из структуры ядра|экспорт в структуру ядра|освобождение внутренних данных структуры',
 profile2D:'профиль из вектора байтов|профиль из буфера заданного размера|сериализация профиля|запись профиля в файл|заголовок профиля|показание IN2 для протокола 1.4, иначе 0|метрические точки|пиксельные значения|яркость точек',
 Profile2D:'копия пиксельных значений|массив точек|массив координат X|массив координат Z',
 'Parameter<T>':'значение параметра|локальное значение',
 'Parameter<T>.ValuesEnum':'числовое значение|подпись для отображения|символьный ключ'
};
function helper(k,cls,s,i){
 const m=nameOf(s), cpp=k==='cpp', label=properties[cls].split('|')[i];
 const type=s.split(m+'(')[0].replace(/^(public |static |template <typename T> )/,'').trim();
 const args={value:cls==='ValueEnum'?'Искомое числовое значение.':'Новое значение: '+label+'.',key:'Символьный ключ из перечисления.',index:'Индекс с нуля.',newValue:'Новое значение типа T.',data:'Полный массив данных таблицы.',Zd:'Координаты Z для всех элементов таблицы.',Xd:'Координаты X для всех элементов таблицы.',fileName:'Путь к файлу таблицы.',file_name:'Путь к файлу.',bytes:m.startsWith('convert')?'Выходной буфер записи SDK.':'Полный буфер записи SDK.',size:'Доступный размер буфера, байт.',parsed:'Выходной аргумент: число обработанных байт.',append:'true — дописать в конец; false — перезаписать файл.',T:'Значение, соответствующее типу параметра.',int:'Временная метка таблицы.',void:'Указатель на подготовленную rf627_approx_table_t версии 6.'};
 const obj={hello_info:'info->',frame:'frame->',version:'version.',param:'param->',ValueEnum:'items.',calib_table:'table->',ApproxTable_v6:'table.',profile2D:'profile->',Profile2D:'profile.','Parameter<T>':'param.','Parameter<T>.ValuesEnum':'item.'}[cls];
 const receiver=s.startsWith('static ')?cls+'::':obj;
 const vars={key:'key',T:'newValue',int:'timestamp',void:'base',index:'0',append:'true',fileName:'"table.bin"',file_name:cls==='profile2D'?'"profiles.bin"':'"table.bin"'};
 let params=argsOf(s).map(x=>vars[argName(x)]||argName(x));
 const call=receiver+m+(s.includes('template')?'<uint32_t>':'')+'('+params.join(', ')+');';
 const getter=type!=='bool'&&type!=='void'||m.startsWith('get');
 const desc=getter?'Результат вызова — '+label+'.':m.startsWith('set')||m==='SetValue'?'Изменяет данные объекта: '+label+'. Для передачи на сканер требуется отдельная запись.':m==='updateTimeStamp'?'Обновляет временную метку таблицы по текущему времени.':label[0].toUpperCase()+label.slice(1)+'.';
 let ret=type==='void'?'Нет.':getter?type+' — '+label+'.':'true при успешном выполнении, иначе false.';
 let note='';
 if(cls==='ValueEnum'&&params.length)note='Если совпадения нет, выбрасывается строковый литерал (const char*).';
 if(cls==='param'&&s.includes('template'))note='В примере предполагается параметр uint32_t. Сначала проверьте getType(): автоматического преобразования между типами нет.';
 if(cls==='ApproxTable_v6'&&['parseFromBytes','readFromFile'].includes(m))note='В 2.29.1 при разборе коэффициенты Z записываются в поле X. Не используйте результат для записи в сканер.';
 if(cls==='profile2D'&&m==='parse_from_bytes')note='Проверяйте parsed и указатель. Используйте полную запись, полученную через convert_to_bytes.';
 if(cls==='version'&&m==='to_uint')note='Числовой код зависит от способа создания объекта. Для отображения используйте to_string().';
 const sample='// '+(cls==='param'&&s.includes('template')?'Тип параметра проверен: uint32_t':desc)+'\n'+(params.includes('parsed')?'int parsed = 0;\n':'')+(type==='void'?'':cpp?(type.includes('&')?'const auto& result = ':'auto result = '):'var result = ')+call;
 return {desc,ret,note,args,sample};
}

const captions={
 adapter:'Сетевой адаптер',search:'Поиск в сети',ip:'Поиск по IP',info:'Сведения о сканере',
 connect:'Подключение',connected:'Состояние подключения',check:'Проверка связи',available:'Доступность сканера',
 disconnect:'Отключение',release:'Освобождение сканера',profile:'Получение профиля',frame:'Получение кадра',
 freeProfile:'Освобождение профиля',encodeProfile:'Сериализация профиля',decodeProfile:'Чтение профиля из буфера',
 read:'Чтение параметров',write:'Запись параметров',save:'Сохранение параметров',restore:'Восстановление параметров',
 get:'Чтение значения',set:'Установка значения',enum:'Установка по ключу',freeParam:'Освобождение параметра',
 start:'Начало записи',stop:'Остановка записи',dump:'Чтение профилей из дампа',capture:'Запуск захвата профилей',
 token:'Токен авторизации',auth:'Установка ключа',reboot:'Перезагрузка устройства',sensor:'Перезагрузка сенсора',
 send:'Передача данных',receive:'Приём данных',custom:'Пользовательская команда',cmd:'Отправка команды',
 add:'Настройка протокола',remove:'Удаление настроек протокола',fw:'Получение прошивки',counters:'Сброс счётчиков'
};
for(const [suffix,kind] of [['Cal','калибровки'],['Approx','аппроксимации']]){
 for(const [op,verb] of Object.entries({create:'Создание',read:'Чтение',write:'Запись',save:'Сохранение',get:'Получение',set:'Замена',encode:'Сериализация',decode:'Десериализация'}))
  captions[op+suffix]=verb+' таблицы '+kind;
}

function entry(k,s,data,code,heading,anchorId){
 const params=argsOf(s).map(x=>{
  const key=argName(x);
  if(!data.args[key])throw Error('Missing argument: '+s+' : '+key);
  const def=x.includes('=')?' По умолчанию: <code>'+esc(x.split('=')[1].trim())+'</code>.':'';
  return '<li><code>'+esc(({T:'value',int:'timestamp',void:'base'})[key]||key)+'</code> — '+esc(data.args[key])+def+'</li>';
 }).join('');
 const proto=s.replace('setValue(T)','setValue(T value)').replace('setTimeStamp(int)','setTimeStamp(int timestamp)').replace('Base(void*)','Base(void* base)').replace(/\((.{56,})\)/,(_,x)=>'(\n    '+x.replaceAll(', ',',\n    ')+')')+(['c','cpp'].includes(k)?';':'');
 if(!data.sample||data.sample.includes('undefined'))throw Error('Missing example: '+s);
 const label=t=>'<p><strong>'+t+'</strong></p>';
 const caption=data.caption|| (heading?.includes('(')?heading.slice(heading.indexOf('(')):'');
 const header=heading?'<h3 id="'+anchorId+'" data-toc="'+esc(heading)+'">'+esc(nameOf(s))+'()'+
  (caption?'<small>'+esc(caption)+'</small>':'')+'</h3>':'';
 return '<div class="method-entry">'+header+'<p class="method-lead">'+esc(data.desc)+'</p>'+code(k,proto)+
  (params?label('Параметры')+'<ul>'+params+'</ul>':'')+
  '<p><strong>Возвращаемое значение:</strong> '+esc(data.ret)+'</p>'+
  (data.note?'<p class="api-note" role="note"><strong>Примечание</strong> '+esc(data.note)+'</p>':'')+
  '<details class="example"><summary>Пример использования</summary>'+code(k,data.sample)+'</details></div>';
}
function renderGroup(k,rows,code,prefix=''){
 const seen={};
 return rows.map(({s,data})=>{
  const m=nameOf(s);
  const count=rows.filter(r=>nameOf(r.s)===m).length;
  seen[m]=(seen[m]||0)+1;
  const title=count>1?m+'('+argsOf(s).map(argName).join(', ')+')':m;
  return entry(k,s,data,code,title,prefix+anchor(m)+(seen[m]>1?'-'+seen[m]:''));
 }).join('');
}
export function reference(k,code,profileUrl,old=false){
 const signatures=snapshot.signatures[k];
 const rows=(old?extra.legacy[k]:signatures).map(s=>{
  const m=nameOf(s);
  const idx=old?signatures.findIndex(t=>nameOf(t)===m):signatures.indexOf(s);
  const id=idx<0?({send_cmd:'cmd',ResetCounters:'counters'})[m]:mapping[k].split(' ')[idx];
  if(!id)throw Error('Missing method: '+s);
  if(['init','version','cleanup'].includes(id)||!old&&k==='c'&&['cmd','cmd1','variadic','profile3'].includes(id))return null;
  const data=explain(k,id,s,old);
  data.caption=captions[id];
  if(id==='set'&&(k==='cpp'||k==='cs'))data.caption=argsOf(s).length>1?'По имени':'По объекту';
  if(id==='send'&&k==='cpp')data.caption=argsOf(s).length>2?'С ответом':'Без ответа';
  data.sample=example(k,id,s,old);
  return {id,s:k==='cs'&&!s.startsWith('public ')?'public '+s:s,data};
 }).filter(Boolean);
 const result=[];
 for(const [title,ids] of groups){
  const entries=rows.filter(x=>ids.split(' ').includes(x.id));
  if(!entries.length)continue;
  const cross=entries.some(x=>x.id==='profile')?'<p><a href="'+profileUrl+'">Поля профиля, точки и форматы данных</a></p>':'';
  result.push(['api-'+result.length,title,cross+renderGroup(k,entries,code)]);
 }
 return result;
}
export function lifecycle(k,code,sample){
 const rows=extra.init[k].slice(0,3).map(s=>{
  const m=nameOf(s), id=m.toLowerCase().includes('cleanup')?'cleanup':m.toLowerCase().includes('version')?'version':'init';
  const data=explain(k,id,s,false);
  const line=sample.split('\n').find(l=>l.includes(m+'(')).trim();
  data.sample=(k==='py'?'# ':'// ')+({init:'Один раз перед поиском',version:'Версия загруженной библиотеки',cleanup:'Все операции со сканерами завершены'})[id]+'\n'+line;
  return [anchor(m),m,entry(k,s,data,code)];
 });
 rows.push(['example','Полный пример',code(k,sample)]);
 if(k==='c'){
  const all=extra.init.c.slice(3).map(s=>({s,data:platform(s)}));
  rows.push(['memory','Память и вывод',renderGroup(k,all.slice(0,8),code)],['network','Сетевые функции платформы',renderGroup(k,all.slice(8),code)]);
 }
 return rows;
}
const context={
 hello_info:'info — результат scanner->get_info(). Перед обращением проверьте указатель.',
 frame:'frame — непустой результат scanner->get_frame().',
 version:'version — копия версии из info->firmware_version().',
 param:'param — проверенный указатель из scanner->get_param(name).',
 ValueEnum:'items — перечисление из param->getEnum&lt;uint32_t&gt;().',
 calib_table:'table — непустой указатель на таблицу калибровки.',
 ApproxTable_v6:'table — объект ApproxTable_v6. Методы преобразования используют структуру rf627_approx_table_t ядра.',
 profile2D:'profile — непустой результат scanner->get_profile2D().',
 Profile2D:'profile — объект, полученный через scanner.GetProfile().',
 'Parameter<T>':'param — параметр, полученный через scanner.GetParam(name).',
 'Parameter<T>.ValuesEnum':'item — один из элементов списка param.valuesEnum.'
};
export function related(k,code,profiles){
 return Object.entries(extra.extra[k]||{}).filter(([cls])=>profiles===(cls.toLowerCase()==='profile2d')).map(([cls,sigs])=>{
  const slug=anchor(cls).replace(/[^a-z0-9]/g,'');
  const rows=sigs.map((s,i)=>({s,data:helper(k,cls,s,i)}));
  return ['type-'+slug,profiles?'Методы профиля':cls.replace('<T>',' (T)'),
   '<p>'+context[cls]+'</p>'+renderGroup(k,rows,code,slug+'-')];
 });
}
