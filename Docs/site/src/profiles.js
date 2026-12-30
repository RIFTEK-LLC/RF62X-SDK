const inline = value => '<code>'+value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')+'</code>';
function table(headers, rows) {
 return '<table><thead><tr>'+headers.map(s=>'<th>'+s+'</th>').join('')+
  '</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(s=>'<td>'+s+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
}
const fields = rows => table(['Поле или метод','Тип','Назначение'],
 rows.map(([name,type,desc])=>[inline(name),inline(type),desc]));
const intro = {
 c:'get_profile2D_from_scanner возвращает указатель на rf627_profile2D_t. Проверьте указатель и поле type, затем выберите соответствующую ветвь объединения.',
 cpp:'Метод rf627smart::get_profile2D() возвращает std::shared_ptr<profile2D>. Проверьте указатель перед вызовом методов. Ссылки на заголовок и массивы действительны, пока существует объект профиля.',
 cs:'Метод RF62X.RF627smart.GetProfile() возвращает RF62X.Profile2D. Перед чтением проверьте, что профиль и его заголовок не равны null.',
 py:'Функция PYSDK_SMART.get_profile2D(scanner) возвращает словарь или None. Ключи массивов и их размеров появляются только при наличии соответствующих данных.'
};
const payload = {
 c:[
  ['type','scanner_types_t','Семейство сканера: kRF627_SMART или kRF627_OLD.'],
  ['rf627smart_profile2D','rf627_smart_profile2D_t*','Профиль Smart. Поля структуры перечислены ниже.'],
  ['rf627old_profile2D','rf627_old_profile2D_t*','Профиль RF627old. Для пикселей используется только pixels_format.']
 ],
 cpp:[
  ['getHeader()','const header&','Параметры измерения и формат данных.'],
  ['getPoints()','const std::vector<point2D_t>&','Координаты поверхности в миллиметрах.'],
  ['getPixels()','const std::vector<unsigned int>&','Отсчёты в пиксельном формате.'],
  ['getIntensity()','const std::vector<uint8_t>&','Яркость по точкам. Если данные не передавались, вектор пуст.'],
  ['getStepCount2()','uint32_t','Счётчик IN2 в Smart 1.4. Для предыдущих версий метод возвращает 0.']
 ],
 cs:[
  ['header','Profile2D.Header','Заголовок полученного профиля.'],
  ['points','List<Point2D>','Координаты поверхности в миллиметрах.'],
  ['pixels','List<uint>','Значения пиксельных отсчётов.'],
  ['intensities','List<byte>','Яркость по точкам, если её передача включена.'],
  ['getPixelsArray()','uint[]','Копия пиксельных отсчётов.'],
  ['getPointsArray()','Point2D[]','Массив точек профиля.'],
  ['getPointsXArray()','float[]','Координаты X всех точек.'],
  ['getPointsZArray()','float[]','Координаты Z всех точек.']
 ],
 py:[
  ['header','dict','Заголовок. Например, profile["header"]["measure_count"].'],
  ['points','rf627_old_point2D_t * N','Массив ctypes с координатами в миллиметрах.'],
  ['points_count','int','Число элементов points.'],
  ['pixels','rfUint16 * N / rfUint32 * N','Массив ctypes: 16 бит в 1.0–1.2, 32 бита в 1.3–1.4.'],
  ['pixels_count','int','Число отсчётов pixels.'],
  ['intensity','rfUint8 * N','Массив ctypes со значениями яркости.'],
  ['intensity_count','int','Число элементов intensity.']
 ]
};
const cData=[
 ['header','rf627_old_profile_header_t','Общий тип заголовка для RF627old и Smart.'],
 ...['pixels_format','pixels_v1_3_format','pixels_v1_4_format'].flatMap((name,i)=>[
  [name+'.pixels',i?'rfUint32*':'rfUint16*','Пиксельные отсчёты для версии '+['1.0–1.2','1.3','1.4'][i]+'.'],
  [name+'.pixels_count','rfUint32','Число отсчётов в этом массиве.']]),
 ['profile_format.points','rf627_old_point2D_t*','Метрические координаты точек.'],
 ['profile_format.points_count','rfUint32','Число точек в профиле.'],
 ['intensity','rfUint8*','Яркость по точкам, если передавалась.'],
 ['intensity_count','rfUint32','Размер массива яркости.']
];
const common=[
 ['data_type',8,'Формат данных. Сопоставляйте с версией протокола по таблице выше.'],
 ['flags',8,'Бит 0 — наличие яркости. В 1.4 бит 1 обозначает интерполяцию, биты 2–3 — индекс канала.'],
 ['device_type',16,'Код модели сканера.'],
 ['serial_number',32,'Серийный номер устройства.'],
 ['system_time',64,'Время начала экспозиции по часам сканера, нс.'],
 ['proto_version_major',8,'Старшая часть версии протокола профиля.'],
 ['proto_version_minor',8,'Младшая часть версии протокола профиля.'],
 ['hardware_params_offset',8,'Смещение блока параметров измерения от начала пакета, байт.'],
 ['data_offset',8,'Смещение начала данных профиля, байт.'],
 ['packet_count',32,'Номер пакета в потоке сканера.'],
 ['measure_count',32,'Номер измерения. Не обязательно совпадает с номером пакета.'],
 ['license_hash',32,'Контрольное значение лицензии устройства.'],
 ['exposure_time',32,'Время экспозиции матрицы, нс.'],
 ['laser_value',32,'Значение управления мощностью лазера при измерении.'],
 ['step_count',32,'Счётчик шагов STEP/DIR или показание энкодера на IN1.'],
 ['dir',8,'Направление счёта в режиме STEP/DIR.'],
 ['payload_size',16,'Размер данных без заголовка, байт.'],
 ['bytes_per_point',8,'Размер отсчёта в потоке, байт. Это не размер объекта точки в приложении.']
];
const formats=[
 ['1.0','0x10, 0x12','0x11, 0x13','—','0x12 и 0x13 — с интерполяцией.'],
 ['1.1','0x10','0x11','0x20','Добавлен полиномиальный профиль.'],
 ['1.2','0x10','0x11','0x20','В стандартной ветви добавлено выравнивание датчиков.'],
 ['1.3','0x10','0x11','0x20','Для стандартной ветви используется 32-разрядный делитель.'],
 ['1.4','0x10','—','0x20','Табличный формат не предусмотрен.']
];
function typed(k,rows){
 return fields(rows.map(([name,bits,desc])=>{
  const type=typeof bits==='string'?bits:({
   c:'rfUint'+bits,cpp:'uint'+bits+'_t',cs:name==='data_type'?'PROFILE_DATA_TYPES':({8:'byte',16:'ushort',32:'uint',64:'ulong'})[bits],
   py:'int (uint'+bits+')'
  })[k];
  return [k==='cs'?name.replace('proto_version','version'):name,type,desc];
 }));
}
function specific(k){
 const native=k==='c', raw=native||k==='py';
 const rows=[
  ['zmr',16,'Диапазон измерений по Z в десятых долях миллиметра. Все версии.'],
  ['xemr',16,'Ширина диапазона по X на дальней границе в десятых долях миллиметра. Все версии.'],
  ['discrete_value',16,'Число дискрет стандартной ветви в 1.0–1.2 и пиксельной ветви в 1.4.'+(k==='cpp'?' В 1.3 сюда копируется pixels_divider с сужением до 16 бит. Значения больше 65535 не сохраняются полностью.':'')],
  ['scaling_factor',native?'rfFloat':'float','Масштаб пересчёта полиномиальных данных (0x20, версии 1.1–1.4). К готовым точкам повторно не применяется.'],
  ['alignment_with_sensor',16,'Выравнивание данных датчиков для стандартной ветви 1.2–1.3 и пиксельной ветви 1.4.']
 ];
 if(k!=='cpp')rows.push(['pixels_divider',32,'Делитель стандартной ветви 1.3. Для пиксельного формата используется при переводе отсчётов в дробные значения.']);
 if(raw)rows.push(['second_sensor_offset',16,'Начальный индекс данных второго датчика в 1.4, формат 0x20.'],
  ['combining_mode',8,'1.4: 1 — первый датчик, 2 — второй, 3 — раздельные данные двух датчиков. Для 0x20 также 0 — объединённый профиль.']);
 if(k!=='cpp')rows.push(['step_count_2',32,'Счётчик STEP/DIR или энкодера на IN2, версия 1.4. Ноль может быть действительным показанием.']);
 let html='';
 if(raw){
  html+=k==='py'?'<p>В SDK 2.30.0 поля объединения не копируются в отдельные ключи словаря. Объект <code>unnamed_1</code> ссылается на освобождённую нативную память. Не читайте из него данные после возврата функции. Из перечисленных ниже полей отдельно копируется только <code>header["step_count_2"]</code>. В предыдущих версиях протокола его значение равно нулю.</p>':
   '<p>В заголовке используется объединение. Выберите одну ветвь по версии и формату. Например, для 1.4 и 0x20 диапазон Z доступен как <code>header.v1_4_polynomial.zmr</code>. Написание <code>standart</code> соответствует исходному коду SDK.</p>';
  html+=table(['Версия','Пиксели и табличный профиль','Полиномиальный профиль'],formats.map(([v],i)=>[v,inline('v1_'+i+'_standart'),i?inline('v1_'+i+'_polynomial'):'—']));
 }
 html+=typed(k,rows);
 if(native)html+='<p>Служебные поля резерва не содержат результатов измерения.</p>'+fields([
  ['v1_0_standart.reserved_0, v1_1_standart.reserved_0','rfUint8[10]','Резерв.'],
  ['v1_1_polynomial.reserved_0, v1_2_polynomial.reserved_0, v1_3_polynomial.reserved_0','rfUint8[8]','Резерв.'],
  ['v1_2_standart.reserved, v1_4_standart.reserved_0','rfUint16','Резерв.'],
  ['v1_2_standart.reserved_0, v1_3_standart.reserved_0','rfUint8[6]','Резерв.'],
  ['v1_4_standart.reserved_1, v1_4_polynomial.reserved_0','rfUint8','Резерв.']]);
 if(!raw)html+='<p>Поля combining_mode и second_sensor_offset не представлены в открытом интерфейсе заголовка этой обёртки.</p>';
 return html;
}
export function profilePage(k,make,back,example,source,methods){
 const native=k==='c', py=k==='py', cs=k==='cs';
 const commonRows=common.slice();
 if(py)commonRows.push(['unnamed_1','union_anon_47','Объединение ctypes. Ограничения доступа приведены ниже.']);
 const parts=[
  ['profile','Данные профиля',fields(payload[k])+(native?'<p>Внутри rf627_smart_profile2D_t выберите только один формат данных. После обработки вызовите free_profile2D один раз для исходного указателя.</p>'+fields(cData):'')],
  ['point',cs?'Точка Point2D':k==='cpp'?'Точка point2D_t':'Точка rf627_old_point2D_t',fields([
   [cs?'X':'x',native?'rfFloat':'float','Поперечная координата точки, мм.'],
   [cs?'Z':'z',native?'rfFloat':'float','Координата вдоль оси измерения, мм.']])+'<p>Метрические точки уже пересчитаны SDK. В пиксельном режиме вместо пар координат возвращается массив отсчётов.</p>'],
  ['formats','Форматы Smart 1.0–1.4','<p>Сначала прочитайте версию в заголовке, затем поле data_type. Прочерк означает, что формат в данной версии не предусмотрен.</p>'+table(['Версия','Пиксели','Табличный','Полиномиальный','Особенности'],formats)],
  ['header','Общие поля заголовка',typed(k,commonRows)],
  ['versions','Поля по версиям протокола',specific(k)]
 ];
 parts.push(...methods);
 parts.push(['links','Связанные разделы','<ul>'+[back,example,source].map(item=>'<li>'+item+'</li>').join('')+'</ul>']);
 return make(intro[k].replace(/std::shared_ptr<profile2D>/,inline('std::shared_ptr<profile2D>')),parts);
}
