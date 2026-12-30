// Sample settings, not defaults. Enum values are firmware keys, not array indices.
// Each comment explains the example in the units or context of that parameter.
const settings={
 user_general_deviceName:['Line-2-RF627','Сканер второй линии','Scanner on line 2'],
 user_general_logSaveEnabled:['TRUE','Сохранять журнал для диагностики','Keep the log for diagnostics'],
 user_sensor_syncSource:['SYNC_INTERNAL','Съёмка по внутреннему таймеру','Use the internal frame timer'],
 user_sensor_framerate:[600,'600 Гц при внутренней синхронизации','600 Hz with internal triggering'],
 user_sensor_exposureControl:['EXPOSE_FIXED','Фиксированная выдержка','Use fixed exposure'],
 user_sensor_exposure1:[300000,'300 мкс в наносекундах','300 µs in nanoseconds'],
 user_sensor_exposure2:[900000,'Вторая выдержка: 900 мкс для тёмных участков','Second exposure: 900 µs for dark areas'],
 user_sensor_exposure3:[1500000,'Третья выдержка: 1,5 мс в режиме EXPOSE_MULTI_3','Third exposure: 1.5 ms in EXPOSE_MULTI_3 mode'],
 user_sensor_exposureAdjust:['TRUE','Включить коррекцию экспозиции','Enable exposure correction'],
 user_sensor_defectivePixels:[[124,387],'Замените список индексами дефектных пикселей своей матрицы','Replace the list with defective pixel indices for your sensor'],

 user_roi_enabled:['TRUE','Ограничить считывание областью интереса','Restrict acquisition to the ROI'],
 user_roi_mode:['ROI_MODE_MANUAL','Задавать положение и размер ROI вручную','Set the ROI position and size manually'],
 user_roi_pos:[120,'Начать ROI со смещения 120 строк','Offset the ROI by 120 rows'],
 user_roi_reqProfSize:[640,'640 точек, кратно шагу 64','640 points in increments of 64'],
 user_roi_size:[128,'128 строк, кратно шагу 8','128 rows in increments of 8'],

 user_network_speed:['LINK_SPEED_1GBIT','Для гигабитного порта при ручной настройке','For a manually configured gigabit port'],
 user_network_autoNeg:['TRUE','Согласовать скорость с коммутатором','Negotiate the link speed with the switch'],
 user_network_ip:[[192,168,1,30],'После смены IP подключитесь по новому адресу','Reconnect at the new address after changing the IP'],
 user_network_mask:[[255,255,255,0],'Маска подсети /24','Subnet mask for a /24 network'],
 user_network_gateway:[[192,168,1,1],'Шлюз в подсети сканера','Gateway on the scanner subnet'],
 user_network_hostIP:[[192,168,1,10],'Адрес компьютера, принимающего профили','IP address of the PC receiving profiles'],
 user_network_hostPort:[50023,'Укажите UDP-порт, который слушает приложение','Use the UDP port the application listens on'],
 user_network_webPort:[8080,'Новый порт веб-интерфейса','New web interface port'],
 user_network_servicePort:[50012,'Обновите сервисный порт и в клиенте','Update the service port in the client as well'],
 user_profitalk_search_localPort:[51010,'Локальный порт поиска ProfiTalk','Local ProfiTalk discovery port'],
 user_profitalk_commands_port:[51011,'Согласуйте порт команд с клиентом ProfiTalk','Match the ProfiTalk command port to the client'],
 user_profitalk_profiles_port:[51012,'Порт для потока профилей ProfiTalk','ProfiTalk profile stream port'],
 user_profitalk_video_port:[51013,'Отдельный порт для видеокадров ProfiTalk','Separate port for ProfiTalk video frames'],
 user_streams_udpEnabled:['TRUE','Передавать профили получателю по UDP','Stream profiles to the receiver over UDP'],
 user_streams_format:['DATA_FORMAT_METRIC','Получать координаты вместо пиксельных отсчётов','Use metric coordinates instead of pixel readings'],
 user_streams_includeIntensity:['TRUE','Передавать яркость каждой точки','Include intensity for each point'],
 user_streams_pointsCount:[1456,'1456 точек в потоке, ширина матрицы не меняется','Stream 1456 points without changing the sensor width'],

 user_processing_intensityClipping:[5,'Ограничение интенсивности: 5 %','Set intensity clipping to 5%'],
 user_processing_threshold:[8,'Порог сигнала: 8 %','Set the signal threshold to 8%'],
 user_processing_signalWidthMin:[2,'Отсечь одиночные пики шириной в одну точку','Reject single-point peaks'],
 user_processing_signalWidthMax:[12,'Ограничить ширину сигнала 12 точками','Limit signal width to 12 points'],
 user_processing_medianMode:['5','Медианный фильтр с окном в 5 точек','Use a five-point median window'],
 user_processing_peakMode:['PEAK_MODE_FIRST','Выбирать первый пик сигнала','Select the first signal peak'],
 user_processing_flip:['FLIP_MODE_X','Отразить профиль по оси X','Mirror the profile along X'],
 user_processing_presetName:['Weld-01','Имя предустановки для контроля шва','Name the preset for weld inspection'],
 user_laser_enabled:['FALSE','Отключить лазер','Turn the laser off'],
 user_laser_value:[0,'Установить мощность 0 %','Set power to 0%'],

 user_trigger_sync_source:['TRIG_SOURCE_IN1','Принимать импульсы с IN1','Accept triggers from IN1'],
 user_trigger_sync_strictEnabled:['TRUE','Использовать строгую синхронизацию','Use strict triggering'],
 user_trigger_sync_divider:[4,'Один запуск на четыре импульса','Trigger once per four pulses'],
 user_trigger_sync_delay:[25000,'Задержка 25 мкс в наносекундах','25 µs delay in nanoseconds'],
 user_trigger_sync_value:[100,'Значение синхронизации для счётчика','Counter synchronization value'],
 user_trigger_counter_type:['TRIG_COUNTER_BIDIR','Учитывать оба направления движения','Count motion in both directions'],
 user_trigger_counter_maxValue:[65535,'Верхняя граница 16-разрядного счётчика','Upper limit of a 16-bit counter'],
 user_trigger_counter_resetTimerEnabled:['TRUE','Разрешить сброс счётчика по таймеру','Enable timed counter reset'],
 user_trigger_counter_resetTimerValue:[1000000000,'Интервал сброса 1 с в наносекундах','One-second reset interval in nanoseconds'],
 user_trigger_counter_value:[0,'Обнулить счётчик перед измерением','Zero the counter before measurement'],
 user_trigger_counter_bissBits:[24,'Для 24-разрядного энкодера BiSS','For a 24-bit BiSS encoder'],
 user_input1_enabled:['TRUE','Включить IN1 для внешнего запуска','Enable IN1 for external triggering'],
 user_input2_enabled:['TRUE','Разрешить обработку сигнала IN2','Enable signal processing on IN2'],
 user_input3_enabled:['TRUE','Включить третий вход','Enable the third input'],
 user_input1_mode:['IN1_MODE_RISE','Запуск по переднему фронту IN1','Trigger on the rising edge of IN1'],
 user_input2_mode:['IN2_MODE_FALL','Регистрировать спад сигнала IN2','Detect a falling edge on IN2'],
 user_input3_mode:['IN3_MODE_RISE','Регистрировать фронт сигнала IN3','Detect a rising edge on IN3'],
 user_input1_minimumDuration:[1000,'Минимальный импульс IN1: 1 мкс','Minimum IN1 pulse: 1 µs'],
 user_input2_minimumDuration:[2000,'Игнорировать импульсы IN2 короче 2 мкс','Ignore IN2 pulses shorter than 2 µs'],
 user_input3_minimumDuration:[500,'Минимальная длительность на IN3: 500 нс','Minimum duration on IN3: 500 ns'],
 user_output1_enabled:['FALSE','Отключить OUT1 перед настройкой','Disable OUT1 before setup'],
 user_output2_enabled:['FALSE','Отключить OUT2 перед настройкой','Disable OUT2 before setup'],
 user_output1_mode:['OUT_MODE_EXPOSE_START','Отмечать начало экспозиции','Signal the start of exposure'],
 user_output2_mode:['OUT_MODE_EXPOSE_TIME','Показать длительность экспозиции на OUT2','Signal the exposure interval on OUT2'],
 user_output1_pulseWidth:[5000,'Импульс OUT1: 5 мкс','OUT1 pulse: 5 µs'],
 user_output2_pulseWidth:[8000,'Импульс OUT2: 8 мкс','OUT2 pulse: 8 µs'],
 user_output1_invertEnable:['TRUE','Инвертировать сигнал OUT1','Invert the OUT1 signal'],
 user_output2_invertEnable:['FALSE','Вернуть прямую полярность OUT2','Restore normal polarity on OUT2'],

 user_dump_enabled:['FALSE','Остановить запись профилей','Stop recording profiles'],
 user_dump_capacity:[2000,'Буфер на 2000 профилей','Reserve space for 2000 profiles'],
 user_dump_view3d_motionType:['MOTION_TYPE_LINEAR','Линейное движение конвейера','Linear conveyor travel'],
 user_dump_view3d_ySource:['Y_AXIS_STEP_COUNTER','Вычислять Y по счётчику шагов','Derive Y from the step counter'],
 user_dump_view3d_yStep:[0.05,'Шаг по Y: 50 мкм в миллиметрах','Y step: 50 µm in millimetres'],
 user_dump_view3d_paintMode:['PAINT_MODE_INTENSITY','Для профилей с данными яркости','For profiles that include intensity'],
 user_dump_view3d_decimation:['DUMP_VIEW3D_DECIM_5','Использовать каждый пятый профиль','Use every fifth profile'],
 user_eip_tcpPort:[44818,'TCP-порт клиента EtherNet/IP','Match the EtherNet/IP TCP port'],
 user_eip_udpPort:[2222,'UDP-порт обмена данными EtherNet/IP','EtherNet/IP UDP data port'],
 user_modbustcp_port:[502,'Стандартный порт Modbus TCP','Standard Modbus TCP port'],
 user_smart_bindDistance:[2.5,'Связать участки на расстоянии до 2,5 мм','Link segments up to 2.5 mm apart'],
 user_smart_divideThreshold:[0.75,'Порог разделения: 0,75 мм','Split threshold: 0.75 mm'],
 user_smart_minContourSize:[12,'Игнорировать контуры короче 12 точек','Skip contours with fewer than 12 points'],
 user_smart_maxLinesCount:[8,'Искать не более 8 прямых','Detect up to eight lines'],
 user_smart_sectorsEnabled:['TRUE','Включить поиск дуг','Enable arc detection'],
 user_smart_sectorsMinPoints:[16,'Не менее 16 точек на дугу','Require at least 16 points per arc'],
 user_smart_sectorsMinR:[5,'Нижняя граница радиуса: 5 мм','Minimum radius: 5 mm'],
 user_smart_sectorsMaxR:[25,'Верхняя граница радиуса: 25 мм','Maximum radius: 25 mm'],
 user_smart_sectorsAccuracy:[0.1,'Точность выделения: 0,1 мм','Detection accuracy: 0.1 mm'],
 user_smart_sectorsCombineThreshold:[0.3,'Порог объединения дуг: 0,3 мм','Arc merge threshold: 0.3 mm'],
 user_smart_outliersFilteringEnabled:['TRUE','Включить фильтрацию выбросов','Enable outlier filtering'],
 user_smart_outliersLineThreshold:[0.15,'Порог для прямых: 0,15 мм','Line outlier threshold: 0.15 mm'],
 user_smart_outliersArcThreshold:[0.25,'Порог для дуг: 0,25 мм','Arc outlier threshold: 0.25 mm'],
 user_inputs_physicalType:['IN_PHYSICAL_RS485','Интерфейс входов RS-485','Select RS-485 inputs'],
 user_outputs_physicalType:['OUT_PHYSICAL_RS485','Интерфейс выходов RS-485','Select RS-485 outputs'],
 user_sysMon_laserDesiredTemp:[22,'Заданная температура: 22 °C','Target temperature: 22 °C'],
 user_sysMon_blowingEnabled:['TRUE','Включить обдув','Turn on cooling airflow'],
 fact_serviceProtocol_maxPacketSize:[1200,'Лимит пакета сервисного протокола в байтах','Service protocol packet limit in bytes']
};

const isArray=p=>p.type==='u32_arr_t'||p.type==='flt_array_t';
const quote=JSON.stringify;
function literal(value,p,lang){
 if(Array.isArray(value)){
  if(lang==='python')return '['+value.join(', ')+']';
  const type=lang==='cpp'?'std::vector<uint32_t>':'new System.Collections.Generic.List<uint>';
  return type+'{'+value.join(', ')+'}';
 }
 if(typeof value==='string')return quote(value);
 if(lang==='python')return String(value);
 if(p.type==='float_t')return value+(Number.isInteger(value)?'.0f':'f');
 if(p.type==='uint32_t'&&lang==='cs')return value+'u';
 return String(value);
}

function readExample(p,lang){
 const py=lang==='python',cpp=lang==='cpp',name=quote(p.name);
 const id=p.name.split('_').pop();
 const variable=py?id.replace(/([a-z0-9])([A-Z])/g,'$1_$2').toLowerCase():id;
 let expression='',result='',hint='',needsElement=false;
 if(p.type==='set_t'){
  const mask=p.valuesSet.find(v=>v.key==='LICENSE_PACKAGE_SMART');
  expression='(value & '+mask.value+') != 0';
  result='hasSmart';
  hint='  // '+mask.key;
 }else if(isArray(p)){
  if(py&&p.type==='flt_array_t'){
   expression='list(value[:param["count"]]) if value else []';
   result='coefficients';
  }else if(id==='firmwareVer'){
   needsElement=!py;
   expression=py?'".".join(map(str, value))':'value[0]';
   result=py?'version':'majorVersion';
  }else if(id==='macAddr'){
   needsElement=!py;
   expression=py?'":".join(f"{b:02X}" for b in value)':'value[0]';
   result=py?'address':'firstOctet';
  }else{
   expression=py?'len(value)':cpp?'value.size()':'value.Count';
   result='count';
  }
 }else if(id.endsWith('PwdHash')){
  expression=py?'bool(value)':cpp?'value.size() != 0':'!string.IsNullOrEmpty(value)';
  result=py?'is_configured':'isConfigured';
 }else if(p.valuesEnum){
  const key=settings[p.name]?.[0];
  const example=p.valuesEnum.find(e=>e.key===key)||p.valuesEnum[0];
  expression='value == '+example.value;
  result=py?'matches_mode':'matchesMode';
  if(example.key==='TRUE'||example.key==='FALSE'){
   expression='value != 0';
   result=py?'is_enabled':'isEnabled';
  }else hint='  '+(py?'# ':'// ')+example.key;
 }
 const suffix=p.units?'  '+(py?'# ':'// ')+p.units:'';
 const target=result?'value':variable;
 if(py)return [
  'import PYSDK_SMART as sdk','',
  'param = sdk.get_param(scanner, '+name+')',
  'if param is not None:',
  '    '+target+' = param["value"]'+suffix,
  ...(result?['    '+result+' = '+expression+hint]:[])
 ].join('\n');
 const declare=cpp?'auto ':'var ';
 const lines=[
  declare+'param = scanner'+(cpp?'->get_param':'.GetParam')+'('+name+');',
  cpp?'if (param) {':'if (param != null) {',
  '    '+declare+target+' = param'+(cpp?'->getValue();':'.GetValue();')+suffix
 ];
 if(result){
  if(needsElement)lines.push('    if ('+(cpp?'value.size()':'value.Count')+' > 0) {');
  lines.push((needsElement?'        ':'    ')+declare+result+' = '+expression+';'+hint);
  if(needsElement)lines.push('    }');
 }
 return [...lines,'}'].join('\n');
}

export function parameterExample(p,lang,action,ru){
 // PYSDK_SMART.get_base_by_type has no working branch for these types.
 if(lang==='python'&&['set_t','double_t'].includes(p.type))return null;
 if(action==='read'||p.access!=='write')return readExample(p,lang);
 const [value,russian,english]=settings[p.name];
 const write=action==='write',name=quote(p.name),v=literal(value,p,lang);
 const comment=(lang==='python'?'# ':'// ')+(ru?russian:english);
 if(lang==='cpp'){
  const setter=p.valuesEnum?'set_param_by_key':'set_param';
  const args=name+', '+v;
  const call='scanner->'+setter+'('+(args.length>34?'\n    ':'')+args+')';
  return [comment,...(write?['if ('+call+')','    scanner->write_params();']:[call+';'])].join('\n');
 }
 if(lang==='cs'){
  const lines=[comment,'var param = scanner.GetParam('+name+')'+
   (p.valuesEnum?'\n    as SDK.SCANNERS.RF62X.Parameter<uint>':'')+';'];
  if(p.valuesEnum){
   lines.push('var option = param?.valuesEnum?.Find(\n    item => item.GetKey() == '+v+');',
    'if (option != null) {','    param.SetValue(option.GetValue());');
  }else lines.push('if (param != null) {','    param.SetValue('+v+');');
  return [...lines,...(write?['    if (scanner.SetParam(param))','        scanner.WriteParams();']:['    scanner.SetParam(param);']),'}'].join('\n');
 }
 // The name/value overload expects enumKeys even on non-enum parameters.
 // Use the dictionary overload for strings, arrays and plain numbers.
 const lines=['import PYSDK_SMART as sdk','',comment,'param = sdk.get_param(scanner, '+name+')'];
 if(p.valuesEnum){
  lines.push('key = '+v,'if param and key in (param.get("enumKeys") or {}):',
   '    param["value"] = param["enumKeys"][key]');
 }else lines.push('if param is not None:', '    param["value"] = '+v);
 return [...lines,...(write?['    if sdk.set_param(scanner, param):','        sdk.write_params(scanner)']:['    sdk.set_param(scanner, param)'])].join('\n');
}
