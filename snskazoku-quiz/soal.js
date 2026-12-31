// Bank soal. Format tiap baris: kategori+tingkat # soal (Indonesia|Melayu|Inggris) # jawaban;jawaban;jawaban;jawaban
// Jawaban PERTAMA selalu yang benar (diacak saat main). Jawaban boleh satu bahasa atau tiga bahasa (id|ms|en).
// Kategori: u=umum s=sains i=Islam b=bola. Tingkat: 1, 2, 3.
window.BANK=`
u1#Warna lampu lalu lintas untuk berhenti?|Apakah warna lampu isyarat untuk berhenti?|What colour traffic light means stop?#Merah|Merah|Red;Hijau|Hijau|Green;Biru|Biru|Blue;Putih|Putih|White
u1#Ada berapa hari dalam seminggu?|Berapa hari dalam seminggu?|How many days are in a week?#7;5;6;8
u1#Hewan apa yang punya belalai?|Haiwan apakah yang mempunyai belalai?|Which animal has a trunk?#Gajah|Gajah|Elephant;Kucing|Kucing|Cat;Kelinci|Arnab|Rabbit;Kuda|Kuda|Horse
u1#Bangun apa yang punya 3 sisi?|Bentuk apakah yang mempunyai 3 sisi?|Which shape has 3 sides?#Segitiga|Segi tiga|Triangle;Persegi|Segi empat sama|Square;Lingkaran|Bulatan|Circle;Segi lima|Pentagon|Pentagon
u1#Ada berapa bulan dalam setahun?|Berapa bulan dalam setahun?|How many months are in a year?#12;10;11;24
u2#Samudra terluas di dunia?|Lautan terluas di dunia?|What is the largest ocean?#Pasifik|Pasifik|Pacific;Atlantik|Atlantik|Atlantic;Hindia|Hindi|Indian;Arktik|Artik|Arctic
u2#Apa ibu kota Jepang?|Apakah ibu negara Jepun?|What is the capital of Japan?#Tokyo;Osaka;Seoul;Beijing
u2#Mata uang Malaysia adalah?|Mata wang Malaysia ialah?|What is Malaysia's currency?#Ringgit;Rupiah;Baht;Peso
u2#Menara Kembar Petronas ada di kota?|Menara Berkembar Petronas terletak di?|Which city has the Petronas Twin Towers?#Kuala Lumpur;Jakarta;Bangkok;Singapura|Singapura|Singapore
u2#Apa ibu kota Prancis?|Apakah ibu negara Perancis?|What is the capital of France?#Paris;London;Roma|Rom|Rome;Madrid
u3#Apa ibu kota Australia?|Apakah ibu negara Australia?|What is the capital of Australia?#Canberra;Sydney;Melbourne;Perth
u3#Negara terluas di dunia?|Negara terluas di dunia?|What is the largest country by area?#Rusia|Rusia|Russia;Kanada|Kanada|Canada;Tiongkok|China|China;Brasil|Brazil|Brazil
u3#Negara dengan wilayah terkecil di dunia?|Negara terkecil di dunia mengikut keluasan?|What is the smallest country by area?#Vatikan|Vatican|Vatican City;Monako|Monaco|Monaco;Maladewa|Maldives|Maldives;Singapura|Singapura|Singapore
u3#Bahasa resmi Brasil?|Bahasa rasmi Brazil?|What is the official language of Brazil?#Portugis|Portugis|Portuguese;Spanyol|Sepanyol|Spanish;Inggris|Inggeris|English;Prancis|Perancis|French
u3#Piramida Giza berada di dekat kota?|Piramid Giza terletak berhampiran bandar?|The pyramids of Giza are near which city?#Kairo|Kaherah|Cairo;Dubai;Istanbul;Baghdad
s1#Kita tinggal di planet apa?|Kita tinggal di planet apa?|Which planet do we live on?#Bumi|Bumi|Earth;Mars|Marikh|Mars;Venus|Zuhrah|Venus;Saturnus|Zuhal|Saturn
s1#Lebah menghasilkan apa?|Lebah menghasilkan apa?|What do bees make?#Madu|Madu|Honey;Susu|Susu|Milk;Keju|Keju|Cheese;Garam|Garam|Salt
s1#Berapa jumlah kaki laba-laba?|Berapakah bilangan kaki labah-labah?|How many legs does a spider have?#8;6;4;10
s1#Air yang membeku menjadi?|Air yang membeku menjadi?|Frozen water becomes?#Es|Ais|Ice;Uap|Wap|Steam;Pasir|Pasir|Sand;Minyak|Minyak|Oil
s1#Kita mencium bau dengan?|Kita menghidu bau dengan?|What do we smell with?#Hidung|Hidung|Nose;Telinga|Telinga|Ear;Mata|Mata|Eye;Tangan|Tangan|Hand
s2#Gas apa yang diserap tumbuhan saat fotosintesis?|Gas apakah yang diserap tumbuhan semasa fotosintesis?|Which gas do plants take in for photosynthesis?#Karbon dioksida|Karbon dioksida|Carbon dioxide;Oksigen|Oksigen|Oxygen;Helium;Nitrogen
s2#Planet terbesar di tata surya?|Planet terbesar dalam sistem suria?|What is the largest planet in the solar system?#Jupiter|Musytari|Jupiter;Bumi|Bumi|Earth;Mars|Marikh|Mars;Saturnus|Zuhal|Saturn
s2#Air mendidih pada suhu berapa di permukaan laut?|Air mendidih pada suhu berapa di aras laut?|At sea level, water boils at?#100 °C;50 °C;80 °C;150 °C
s2#Apa pusat tata surya kita?|Apakah pusat sistem suria kita?|What is at the centre of our solar system?#Matahari|Matahari|The Sun;Bulan|Bulan|The Moon;Bumi|Bumi|Earth;Jupiter|Musytari|Jupiter
s2#Organ yang memompa darah?|Organ yang mengepam darah?|Which organ pumps blood?#Jantung|Jantung|Heart;Paru-paru|Paru-paru|Lungs;Lambung|Perut|Stomach;Ginjal|Buah pinggang|Kidney
s3#Lambang kimia emas?|Simbol kimia bagi emas?|What is the chemical symbol for gold?#Au;Ag;Fe;Go
s3#Satuan gaya dalam SI?|Unit SI bagi daya?|What is the SI unit of force?#Newton;Joule;Watt;Volt
s3#pH larutan netral pada 25 °C?|pH larutan neutral pada 25 °C?|What is the pH of a neutral solution at 25 °C?#7;1;10;14
s3#Bagian sel yang menghasilkan sebagian besar energi?|Bahagian sel yang menghasilkan kebanyakan tenaga?|Which cell part makes most of the cell's energy?#Mitokondria|Mitokondria|Mitochondria;Inti sel|Nukleus|Nucleus;Ribosom|Ribosom|Ribosome;Vakuola|Vakuol|Vacuole
s3#Gas terbanyak di atmosfer Bumi?|Gas paling banyak dalam atmosfera Bumi?|Which gas is most common in Earth's atmosphere?#Nitrogen;Oksigen|Oksigen|Oxygen;Karbon dioksida|Karbon dioksida|Carbon dioxide;Argon
i1#Ada berapa rukun Islam?|Berapakah bilangan rukun Islam?|How many pillars of Islam are there?#5;4;6;7
i1#Berapa kali salat wajib dalam sehari?|Berapa kali solat fardu dalam sehari?|How many daily obligatory prayers are there?#5;3;4;6
i1#Umat Islam wajib berpuasa di bulan?|Umat Islam wajib berpuasa pada bulan?|In which month must Muslims fast?#Ramadan;Syawal|Syawal|Shawwal;Rajab;Muharam|Muharam|Muharram
i1#Kitab suci umat Islam?|Kitab suci umat Islam?|What is the holy book of Islam?#Al-Qur'an|Al-Quran|The Qur'an;Taurat|Taurat|The Torah;Injil|Injil|The Gospel;Zabur|Zabur|The Psalms
i1#Saat salat, umat Islam menghadap ke?|Semasa solat, umat Islam menghadap ke arah?|Muslims face what when praying?#Ka'bah|Kaabah|The Kaaba;Gunung Uhud|Gunung Uhud|Mount Uhud;Gua Hira|Gua Hira|Cave of Hira;Bukit Safa|Bukit Safa|Safa hill
i2#Ada berapa rukun iman?|Berapakah bilangan rukun iman?|How many articles of faith (iman) are there?#6;5;4;7
i2#Surah pertama dalam mushaf Al-Qur'an?|Surah pertama dalam mushaf Al-Quran?|Which surah comes first in the Qur'an?#Al-Fatihah;Al-Baqarah;An-Nas;Al-Ikhlas
i2#Berapa rakaat salat Magrib?|Berapa rakaat solat Maghrib?|How many rak'ahs are in Maghrib prayer?#3;2;4;5
i2#Nabi yang membuat bahtera?|Nabi yang membina bahtera?|Which prophet built the ark?#Nuh|Nuh|Nuh (Noah);Musa|Musa|Musa (Moses);Yunus|Yunus|Yunus (Jonah);Isa|Isa|Isa (Jesus)
i2#Berapa jumlah surah dalam Al-Qur'an?|Berapakah jumlah surah dalam Al-Quran?|How many surahs are in the Qur'an?#114;99;100;120
i3#Al-Qur'an terbagi menjadi berapa juz?|Al-Quran terbahagi kepada berapa juzuk?|The Qur'an is divided into how many juz?#30;20;25;40
i3#Surah terpanjang dalam Al-Qur'an?|Surah terpanjang dalam Al-Quran?|What is the longest surah in the Qur'an?#Al-Baqarah;Ali 'Imran|Ali 'Imran|Aal-Imran;An-Nisa;Yasin|Yasin|Ya-Sin
i3#Ibadah haji dilaksanakan pada bulan?|Ibadah haji dilaksanakan pada bulan?|In which month is Hajj performed?#Zulhijah|Zulhijjah|Dhul Hijjah;Ramadan;Syakban|Syaaban|Sha'ban;Safar
i3#Malaikat yang menyampaikan wahyu?|Malaikat yang menyampaikan wahyu?|Which angel delivered revelation?#Jibril|Jibril|Jibril (Gabriel);Mikail|Mikail|Mikail (Michael);Israfil;Malik
i3#Sahabat yang mengusulkan menggali parit di Perang Khandaq?|Sahabat yang mencadangkan parit dalam Perang Khandak?|Which companion suggested the trench at the Battle of the Trench?#Salman al-Farisi;Bilal bin Rabah;Khalid bin al-Walid;Anas bin Malik
b1#Berapa pemain satu tim sepak bola di lapangan?|Berapa pemain sepasukan bola sepak di atas padang?|How many players does a football team have on the pitch?#11;9;10;12
b1#Siapa yang boleh memegang bola dengan tangan di kotak penalti sendiri?|Siapakah yang boleh memegang bola dengan tangan di kotak penalti sendiri?|Who may handle the ball in their own penalty area?#Kiper|Penjaga gol|Goalkeeper;Penyerang|Penyerang|Striker;Bek|Pertahanan|Defender;Gelandang|Pemain tengah|Midfielder
b1#Kartu apa yang membuat pemain keluar lapangan?|Kad apakah yang menyebabkan pemain dibuang padang?|Which card sends a player off?#Merah|Merah|Red;Hijau|Hijau|Green;Biru|Biru|Blue;Putih|Putih|White
b1#Pertandingan sepak bola biasa ada berapa babak?|Perlawanan bola sepak biasa ada berapa separuh masa?|How many halves are in a normal football match?#2;1;3;4
b1#Siapa yang memimpin pertandingan?|Siapakah yang mengadili perlawanan?|Who is in charge of the match?#Wasit|Pengadil|Referee;Kiper|Penjaga gol|Goalkeeper;Penonton|Penonton|Spectator;Pelatih|Jurulatih|Coach
b2#Berapa menit waktu normal pertandingan?|Berapa minit masa biasa perlawanan?|How many minutes is a normal match?#90;60;80;100
b2#Jarak titik penalti dari garis gawang?|Jarak titik penalti dari garisan gol?|How far is the penalty spot from the goal line?#11 m;9 m;15 m;20 m
b2#Hat-trick berarti mencetak berapa gol?|Hatrik bermaksud menjaringkan berapa gol?|A hat-trick is how many goals?#3;2;4;5
b2#Bola keluar lewat garis samping, dimulai lagi dengan?|Bola keluar melalui garisan tepi, dimulakan semula dengan?|The ball goes out over the touchline. How does play restart?#Lemparan ke dalam|Balingan ke dalam|Throw-in;Tendangan sudut|Sepakan penjuru|Corner kick;Penalti|Penalti|Penalty;Tendangan gawang|Sepakan gol|Goal kick
b2#Dua kartu kuning untuk satu pemain menjadi?|Dua kad kuning untuk seorang pemain menjadi?|Two yellow cards for one player means?#Kartu merah|Kad merah|A red card;Penalti|Penalti|A penalty;Tidak apa-apa|Tiada apa-apa|Nothing;Gol lawan|Gol lawan|A goal to rivals
b3#Juara Piala Dunia pria 2022?|Juara Piala Dunia lelaki 2022?|Who won the 2022 men's World Cup?#Argentina;Prancis|Perancis|France;Kroasia|Croatia|Croatia;Brasil|Brazil|Brazil
b3#Tuan rumah Piala Dunia pertama tahun 1930?|Tuan rumah Piala Dunia pertama pada 1930?|Who hosted the first World Cup in 1930?#Uruguay;Italia|Itali|Italy;Brasil|Brazil|Brazil;Inggris|England|England
b3#Juara Piala Dunia pria 2018?|Juara Piala Dunia lelaki 2018?|Who won the 2018 men's World Cup?#Prancis|Perancis|France;Jerman|Jerman|Germany;Kroasia|Croatia|Croatia;Spanyol|Sepanyol|Spain
b3#Piala Dunia 2002 diadakan di Korea Selatan dan?|Piala Dunia 2002 diadakan di Korea Selatan dan?|The 2002 World Cup was held in South Korea and?#Jepang|Jepun|Japan;Tiongkok|China|China;Thailand;Australia
b3#VAR singkatan dari?|VAR ialah singkatan bagi?|What does VAR stand for?#Video Assistant Referee;Video Action Replay;Virtual Area Referee;Visual Assist Review`.trim().split('\n').map(l=>{const[a,q,o]=l.split('#');const t=x=>{const v=x.split('|');return v.length>1?v:[x,x,x]};return{c:a[0],l:+a[1],q:t(q),o:o.split(';').map(t)}});
