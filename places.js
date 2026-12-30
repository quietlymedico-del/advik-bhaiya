(function () {
  var D = {
    'Andhra Pradesh': 'Anantapur,Eluru,Guntur,Kadapa,Kakinada,Kurnool,Nellore,Ongole,Rajahmundry,Srikakulam,Tirupati,Vijayawada,Visakhapatnam,Vizianagaram',
    'Arunachal Pradesh': 'Bomdila,Itanagar,Naharlagun,Pasighat,Tawang,Ziro',
    'Assam': 'Barpeta,Bongaigaon,Dhubri,Dibrugarh,Guwahati,Jorhat,Nagaon,Silchar,Tezpur,Tinsukia',
    'Bihar': 'Araria,Arwal,Aurangabad,Banka,Begusarai,Bhagalpur,Bhojpur,Buxar,Darbhanga,East Champaran,Gaya,Gopalganj,Jamui,Jehanabad,Kaimur,Katihar,Khagaria,Kishanganj,Lakhisarai,Madhepura,Madhubani,Munger,Muzaffarpur,Nalanda,Nawada,Patna,Purnia,Rohtas,Saharsa,Samastipur,Saran,Sheikhpura,Sheohar,Sitamarhi,Siwan,Supaul,Vaishali,West Champaran',
    'Chhattisgarh': 'Ambikapur,Bhilai,Bilaspur,Dhamtari,Durg,Jagdalpur,Korba,Raigarh,Raipur,Rajnandgaon',
    'Goa': 'Mapusa,Margao,Panaji,Ponda,Vasco da Gama',
    'Gujarat': 'Ahmedabad,Anand,Bharuch,Bhavnagar,Bhuj,Gandhinagar,Jamnagar,Junagadh,Mehsana,Rajkot,Surat,Vadodara,Vapi',
    'Haryana': 'Ambala,Bhiwani,Faridabad,Gurugram,Hisar,Karnal,Kurukshetra,Panchkula,Panipat,Rewari,Rohtak,Sirsa,Sonipat,Yamunanagar',
    'Himachal Pradesh': 'Bilaspur,Chamba,Dharamshala,Hamirpur,Kullu,Mandi,Shimla,Solan,Una',
    'Jharkhand': 'Bokaro,Chaibasa,Deoghar,Dhanbad,Dumka,Giridih,Hazaribagh,Jamshedpur,Medininagar,Ramgarh,Ranchi',
    'Karnataka': 'Ballari,Belagavi,Bengaluru,Bidar,Davanagere,Hubballi,Kalaburagi,Mangaluru,Mysuru,Shivamogga,Tumakuru,Udupi,Vijayapura',
    'Kerala': 'Alappuzha,Kannur,Kasaragod,Kochi,Kollam,Kottayam,Kozhikode,Malappuram,Palakkad,Thiruvananthapuram,Thrissur',
    'Madhya Pradesh': 'Bhopal,Chhindwara,Dewas,Gwalior,Indore,Jabalpur,Katni,Ratlam,Rewa,Sagar,Satna,Shahdol,Ujjain',
    'Maharashtra': 'Ahmednagar,Akola,Amravati,Chhatrapati Sambhajinagar,Jalgaon,Kolhapur,Latur,Mumbai,Nagpur,Nanded,Nashik,Pune,Sangli,Satara,Solapur,Thane',
    'Manipur': 'Bishnupur,Churachandpur,Imphal,Thoubal,Ukhrul',
    'Meghalaya': 'Jowai,Nongpoh,Nongstoin,Shillong,Tura',
    'Mizoram': 'Aizawl,Champhai,Kolasib,Lunglei,Serchhip',
    'Nagaland': 'Dimapur,Kohima,Mokokchung,Tuensang,Wokha',
    'Odisha': 'Balasore,Baripada,Berhampur,Bhubaneswar,Cuttack,Jharsuguda,Puri,Rourkela,Sambalpur',
    'Punjab': 'Amritsar,Bathinda,Firozpur,Hoshiarpur,Jalandhar,Ludhiana,Moga,Mohali,Pathankot,Patiala,Sangrur',
    'Rajasthan': 'Ajmer,Alwar,Barmer,Bharatpur,Bhilwara,Bikaner,Churu,Jaipur,Jaisalmer,Jhunjhunu,Jodhpur,Kota,Sikar,Sri Ganganagar,Udaipur',
    'Sikkim': 'Gangtok,Gyalshing,Mangan,Namchi',
    'Tamil Nadu': 'Chennai,Coimbatore,Cuddalore,Dindigul,Erode,Madurai,Salem,Thanjavur,Thoothukudi,Tiruchirappalli,Tirunelveli,Tiruppur,Vellore',
    'Telangana': 'Adilabad,Hyderabad,Karimnagar,Khammam,Mahbubnagar,Nalgonda,Nizamabad,Siddipet,Warangal',
    'Tripura': 'Agartala,Ambassa,Belonia,Dharmanagar,Kailashahar,Udaipur',
    'Uttar Pradesh': 'Agra,Aligarh,Ambedkar Nagar,Amethi,Amroha,Auraiya,Ayodhya,Azamgarh,Baghpat,Bahraich,Ballia,Balrampur,Banda,Barabanki,Bareilly,Basti,Bhadohi,Bijnor,Budaun,Bulandshahr,Chandauli,Chitrakoot,Deoria,Etah,Etawah,Farrukhabad,Fatehpur,Firozabad,Gautam Buddha Nagar,Ghaziabad,Ghazipur,Gonda,Gorakhpur,Hamirpur,Hapur,Hardoi,Hathras,Jalaun,Jaunpur,Jhansi,Kannauj,Kanpur Dehat,Kanpur Nagar,Kasganj,Kaushambi,Kushinagar,Lakhimpur Kheri,Lalitpur,Lucknow,Maharajganj,Mahoba,Mainpuri,Mathura,Mau,Meerut,Mirzapur,Moradabad,Muzaffarnagar,Pilibhit,Pratapgarh,Prayagraj,Raebareli,Rampur,Saharanpur,Sambhal,Sant Kabir Nagar,Shahjahanpur,Shamli,Shravasti,Siddharthnagar,Sitapur,Sonbhadra,Sultanpur,Unnao,Varanasi',
    'Uttarakhand': 'Almora,Dehradun,Haldwani,Haridwar,Nainital,Pithoragarh,Rishikesh,Roorkee,Rudrapur',
    'West Bengal': 'Asansol,Bardhaman,Darjeeling,Durgapur,Howrah,Kharagpur,Kolkata,Malda,Siliguri',
    'Andaman and Nicobar Islands': 'Port Blair',
    'Chandigarh': 'Chandigarh',
    'Dadra and Nagar Haveli and Daman and Diu': 'Daman,Diu,Silvassa',
    'Delhi': 'Central Delhi,East Delhi,New Delhi,North Delhi,South Delhi,West Delhi',
    'Jammu and Kashmir': 'Anantnag,Baramulla,Jammu,Kathua,Srinagar,Udhampur',
    'Ladakh': 'Kargil,Leh',
    'Lakshadweep': 'Kavaratti',
    'Puducherry': 'Karaikal,Mahe,Puducherry,Yanam'
  };
  var OTHER = 'Other';
  function opt(sel, value, text) {
    var o = document.createElement('option');
    o.value = value; o.textContent = text || value;
    sel.append(o);
  }
  window.placeFields = function (v) {
    var state = document.createElement('select'), city = document.createElement('div');
    var list = document.createElement('select'), typed = document.createElement('input');
    state.setAttribute('aria-label', 'State');
    list.setAttribute('aria-label', 'City / District');
    typed.placeholder = 'Apne city / village ka naam likho';
    opt(state, '', 'Select state');
    Object.keys(D).forEach(function (s) { opt(state, s); });
    if (v.state && !D[v.state]) opt(state, v.state);
    state.value = v.state || '';
    function fill(saved) {
      var names = D[state.value] ? D[state.value].split(',') : [];
      list.replaceChildren();
      opt(list, '', state.value ? 'Select city' : 'Pehle state chuno');
      names.forEach(function (n) { opt(list, n); });
      if (state.value) opt(list, OTHER, 'Other (khud likho)');
      list.value = !saved ? '' : names.indexOf(saved) > -1 ? saved : OTHER;
      typed.value = list.value === OTHER ? saved : '';
      typed.hidden = list.value !== OTHER;
    }
    state.onchange = function () { fill(''); };
    list.onchange = function () { typed.hidden = list.value !== OTHER; };
    fill(v.city || '');
    city.append(list, typed);
    Object.defineProperty(city, 'value', { get: function () { return list.value === OTHER ? typed.value : list.value; } });
    return { state: state, city: city };
  };
})();
