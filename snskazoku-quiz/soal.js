// Bank soal. Format tiap baris: kategori+tingkat # soal (Indonesia|Melayu|Inggris) # jawaban;jawaban;jawaban;jawaban
// Jawaban PERTAMA selalu yang benar (diacak saat main). Jawaban boleh satu bahasa atau tiga bahasa (id|ms|en).
// Tambah soal: tulis baris baru dengan format yang sama. Jangan pakai tanda # ; | di dalam teks.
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
b3#VAR singkatan dari?|VAR ialah singkatan bagi?|What does VAR stand for?#Video Assistant Referee;Video Action Replay;Virtual Area Referee;Visual Assist Review
u1#Hewan apa yang mengeong?|Haiwan apakah yang mengiau?|Which animal says meow?#Kucing|Kucing|Cat;Anjing|Anjing|Dog;Sapi|Lembu|Cow;Ayam|Ayam|Chicken
u1#Warna campuran merah dan kuning?|Campuran warna merah dan kuning?|What colour do red and yellow make?#Oranye|Jingga|Orange;Hijau|Hijau|Green;Ungu|Ungu|Purple;Cokelat|Coklat|Brown
u1#Warna campuran biru dan kuning?|Campuran warna biru dan kuning?|What colour do blue and yellow make?#Hijau|Hijau|Green;Oranye|Jingga|Orange;Ungu|Ungu|Purple;Merah muda|Merah jambu|Pink
u1#Hari setelah Senin?|Hari selepas Isnin?|Which day comes after Monday?#Selasa|Selasa|Tuesday;Rabu|Rabu|Wednesday;Minggu|Ahad|Sunday;Kamis|Khamis|Thursday
u1#Satu jam ada berapa menit?|Satu jam ada berapa minit?|How many minutes are in an hour?#60;30;100;24
u1#Satu hari ada berapa jam?|Satu hari ada berapa jam?|How many hours are in a day?#24;12;20;60
u1#Bulan pertama dalam setahun?|Bulan pertama dalam setahun?|What is the first month of the year?#Januari|Januari|January;Maret|Mac|March;Desember|Disember|December;Juni|Jun|June
u1#Benda apa yang dipakai saat hujan?|Benda apakah yang digunakan ketika hujan?|What do you use when it rains?#Payung|Payung|Umbrella;Bantal|Bantal|Pillow;Sendok|Sudu|Spoon;Kipas|Kipas|Fan
u1#Persegi punya berapa sudut?|Segi empat sama ada berapa penjuru?|How many corners does a square have?#4;3;5;6
u1#Siapa yang memadamkan api?|Siapakah yang memadamkan api?|Who puts out fires?#Pemadam kebakaran|Ahli bomba|Firefighter;Guru|Guru|Teacher;Koki|Tukang masak|Chef;Pilot|Juruterbang|Pilot
u1#Hewan apa yang disebut raja hutan?|Haiwan apakah yang digelar raja rimba?|Which animal is called the king of the jungle?#Singa|Singa|Lion;Jerapah|Zirafah|Giraffe;Rusa|Rusa|Deer;Monyet|Monyet|Monkey
u1#Hewan berleher paling panjang?|Haiwan yang mempunyai leher paling panjang?|Which animal has the longest neck?#Jerapah|Zirafah|Giraffe;Gajah|Gajah|Elephant;Unta|Unta|Camel;Kuda|Kuda|Horse
u2#Ada berapa huruf dalam alfabet Latin dasar?|Berapa huruf dalam abjad Rumi asas?|How many letters are in the English alphabet?#26;24;25;28
u2#Tahun kabisat ada berapa hari?|Tahun lompat ada berapa hari?|How many days are in a leap year?#366;365;364;360
u2#Gunung tertinggi di dunia di atas permukaan laut?|Gunung tertinggi di dunia dari aras laut?|What is the highest mountain above sea level?#Everest;Kinabalu;Fuji;Kilimanjaro
u2#Gunung tertinggi di Malaysia?|Gunung tertinggi di Malaysia?|What is the highest mountain in Malaysia?#Kinabalu;Tahan;Ledang;Jerai
u2#Candi Borobudur ada di negara?|Candi Borobudur terletak di negara?|Borobudur temple is in which country?#Indonesia;Kamboja|Kemboja|Cambodia;Thailand;India
u2#Menara Eiffel ada di kota?|Menara Eiffel terletak di bandar?|The Eiffel Tower is in which city?#Paris;London;Berlin;Madrid
u2#Benua terluas di dunia?|Benua terbesar di dunia?|What is the largest continent?#Asia;Afrika|Afrika|Africa;Eropa|Eropah|Europe;Australia
u2#Satu abad berapa tahun?|Satu abad berapa tahun?|How many years are in a century?#100;10;50;1000
u2#Hewan darat tercepat?|Haiwan darat paling pantas?|What is the fastest land animal?#Cheetah;Singa|Singa|Lion;Kuda|Kuda|Horse;Serigala|Serigala|Wolf
u2#Hewan terbesar di dunia?|Haiwan terbesar di dunia?|What is the largest animal in the world?#Paus biru|Paus biru|Blue whale;Gajah|Gajah|Elephant;Hiu paus|Yu paus|Whale shark;Jerapah|Zirafah|Giraffe
u2#Tembok Besar ada di negara?|Tembok Besar terletak di negara?|The Great Wall is in which country?#Tiongkok|China|China;Jepang|Jepun|Japan;Mongolia;Korea Selatan|Korea Selatan|South Korea
u3#Taj Mahal ada di kota?|Taj Mahal terletak di bandar?|The Taj Mahal is in which city?#Agra;Delhi;Mumbai;Jaipur
u3#Kolosseum ada di kota?|Colosseum terletak di bandar?|The Colosseum is in which city?#Roma|Rom|Rome;Athena|Athens|Athens;Paris;Milan
u3#Siapa pelukis Mona Lisa?|Siapakah pelukis Mona Lisa?|Who painted the Mona Lisa?#Leonardo da Vinci;Vincent van Gogh;Pablo Picasso;Michelangelo
u3#Terusan yang menghubungkan Laut Tengah dan Laut Merah?|Terusan yang menghubungkan Laut Mediterranean dan Laut Merah?|Which canal links the Mediterranean and the Red Sea?#Suez;Panama;Kiel;Korintus|Corinth|Corinth
u3#Malaysia merdeka (Malaya) pada tahun?|Tanah Melayu merdeka pada tahun?|In which year did Malaya become independent?#1957;1945;1963;1965
u3#Indonesia menyatakan kemerdekaan pada tahun?|Indonesia mengisytiharkan kemerdekaan pada tahun?|In which year did Indonesia declare independence?#1945;1949;1957;1928
u3#Markas besar PBB ada di kota?|Ibu pejabat PBB terletak di bandar?|The UN headquarters is in which city?#New York;Jenewa|Geneva|Geneva;London;Paris
u3#Gurun panas terluas di dunia?|Gurun panas terbesar di dunia?|What is the largest hot desert?#Sahara;Gobi;Kalahari;Atacama
u3#Selat antara Semenanjung Malaysia dan Sumatra?|Selat antara Semenanjung Malaysia dengan Sumatera?|Which strait lies between Peninsular Malaysia and Sumatra?#Selat Malaka|Selat Melaka|Strait of Malacca;Selat Sunda|Selat Sunda|Sunda Strait;Selat Bali|Selat Bali|Bali Strait;Selat Lombok|Selat Lombok|Lombok Strait
u3#Pulau terbesar di dunia?|Pulau terbesar di dunia?|What is the world's largest island?#Greenland;Borneo|Borneo|Borneo;Madagaskar|Madagascar|Madagascar;Papua|New Guinea|New Guinea
s1#Benda langit yang menyinari kita di siang hari?|Objek langit yang menyinari kita pada waktu siang?|What lights up our day from the sky?#Matahari|Matahari|The Sun;Bulan|Bulan|The Moon;Bintang jatuh|Tahi bintang|A meteor;Pelangi|Pelangi|A rainbow
s1#Ikan bernapas dengan?|Ikan bernafas menggunakan?|Fish breathe with?#Insang|Insang|Gills;Paru-paru|Paru-paru|Lungs;Hidung|Hidung|Nose;Sirip|Sirip|Fins
s1#Burung terbang memakai?|Burung terbang menggunakan?|Birds fly with their?#Sayap|Kepak|Wings;Paruh|Paruh|Beak;Kaki|Kaki|Legs;Ekor|Ekor|Tail
s1#Ulat berubah menjadi?|Ulat beluncas berubah menjadi?|A caterpillar turns into?#Kupu-kupu|Rama-rama|A butterfly;Lebah|Lebah|A bee;Semut|Semut|An ant;Laba-laba|Labah-labah|A spider
s1#Manusia punya berapa pancaindra?|Manusia mempunyai berapa deria utama?|How many main senses do people have?#5;3;4;8
s1#Bagian tumbuhan yang menyerap air dari tanah?|Bahagian tumbuhan yang menyerap air dari tanah?|Which plant part takes in water from the soil?#Akar|Akar|Roots;Bunga|Bunga|Flower;Buah|Buah|Fruit;Daun|Daun|Leaf
s1#Kita melihat dengan?|Kita melihat dengan?|We see with our?#Mata|Mata|Eyes;Telinga|Telinga|Ears;Lidah|Lidah|Tongue;Kulit|Kulit|Skin
s1#Benda yang ditarik magnet?|Benda yang ditarik oleh magnet?|What does a magnet attract?#Paku besi|Paku besi|An iron nail;Kertas|Kertas|Paper;Kayu|Kayu|Wood;Plastik|Plastik|Plastic
s1#Kecebong tumbuh menjadi?|Berudu membesar menjadi?|A tadpole grows into?#Katak|Katak|A frog;Ikan|Ikan|A fish;Ular|Ular|A snake;Cicak|Cicak|A gecko
s1#Semut punya berapa kaki?|Semut ada berapa kaki?|How many legs does an ant have?#6;4;8;10
s1#Kita merasakan manis dengan?|Kita merasa manis dengan?|We taste sweetness with our?#Lidah|Lidah|Tongue;Hidung|Hidung|Nose;Tangan|Tangan|Hands;Mata|Mata|Eyes
s1#Ada berapa warna pelangi yang biasa disebut?|Pelangi biasanya dikatakan ada berapa warna?|How many colours do we usually say a rainbow has?#7;5;6;10
s2#Bagian tumbuhan tempat utama fotosintesis?|Bahagian tumbuhan tempat utama fotosintesis?|Where does most photosynthesis happen?#Daun|Daun|Leaves;Akar|Akar|Roots;Bunga|Bunga|Flowers;Biji|Biji benih|Seeds
s2#Planet yang disebut Planet Merah?|Planet yang digelar Planet Merah?|Which planet is called the Red Planet?#Mars|Marikh|Mars;Venus|Zuhrah|Venus;Jupiter|Musytari|Jupiter;Neptunus|Neptun|Neptune
s2#Satelit alami Bumi?|Satelit semula jadi Bumi?|What is Earth's natural satellite?#Bulan|Bulan|The Moon;Matahari|Matahari|The Sun;Mars|Marikh|Mars;Komet|Komet|A comet
s2#Perubahan air menjadi uap disebut?|Perubahan air menjadi wap dipanggil?|Water turning into vapour is called?#Penguapan|Penyejatan|Evaporation;Pembekuan|Pembekuan|Freezing;Pencairan|Peleburan|Melting;Pengembunan|Kondensasi|Condensation
s2#Air membeku pada suhu?|Air membeku pada suhu?|Water freezes at?#0 °C;10 °C;−20 °C;32 °C
s2#Hewan pemakan tumbuhan disebut?|Haiwan yang makan tumbuhan dipanggil?|Animals that eat plants are called?#Herbivora|Herbivor|Herbivores;Karnivora|Karnivor|Carnivores;Omnivora|Omnivor|Omnivores;Predator|Pemangsa|Predators
s2#Organ terbesar tubuh manusia?|Organ terbesar badan manusia?|What is the largest organ of the human body?#Kulit|Kulit|Skin;Jantung|Jantung|Heart;Hati|Hati|Liver;Otak|Otak|Brain
s2#Alat untuk mengukur suhu?|Alat untuk mengukur suhu?|What measures temperature?#Termometer|Termometer|Thermometer;Penggaris|Pembaris|Ruler;Timbangan|Penimbang|Scales;Kompas|Kompas|Compass
s2#Bumi mengelilingi Matahari dalam waktu sekitar?|Bumi mengelilingi Matahari dalam masa kira-kira?|Earth goes around the Sun in about?#365 hari|365 hari|365 days;24 jam|24 jam|24 hours;30 hari|30 hari|30 days;7 hari|7 hari|7 days
s2#Mamalia yang bisa terbang?|Mamalia yang boleh terbang?|Which mammal can fly?#Kelelawar|Kelawar|Bat;Burung hantu|Burung hantu|Owl;Penguin;Ayam|Ayam|Chicken
s3#Rumus kimia air?|Formula kimia air?|What is the chemical formula of water?#H₂O;CO₂;O₂;NaCl
s3#Rumus kimia garam dapur?|Formula kimia garam biasa?|What is the formula of table salt?#NaCl;H₂O;KCl;CaCO₃
s3#Satuan arus listrik?|Unit arus elektrik?|What is the unit of electric current?#Ampere;Volt;Ohm;Watt
s3#Satuan hambatan listrik?|Unit rintangan elektrik?|What is the unit of electrical resistance?#Ohm;Volt;Ampere;Newton
s3#Sel darah yang membawa oksigen?|Sel darah yang membawa oksigen?|Which blood cells carry oxygen?#Sel darah merah|Sel darah merah|Red blood cells;Sel darah putih|Sel darah putih|White blood cells;Trombosit|Platelet|Platelets;Sel saraf|Sel saraf|Nerve cells
s3#Hormon yang menurunkan gula darah?|Hormon yang menurunkan gula darah?|Which hormone lowers blood sugar?#Insulin;Adrenalin|Adrenalin|Adrenaline;Glukagon|Glukagon|Glucagon;Melatonin
s3#Pigmen hijau pada daun?|Pigmen hijau pada daun?|What is the green pigment in leaves?#Klorofil|Klorofil|Chlorophyll;Hemoglobin;Melanin;Karoten|Karotena|Carotene
s3#Siapa yang merumuskan hukum gravitasi universal?|Siapakah yang merumuskan hukum kegravitian semesta?|Who set out the law of universal gravitation?#Isaac Newton;Thomas Edison;Marie Curie;Charles Darwin
s3#Planet dengan suhu permukaan terpanas?|Planet dengan suhu permukaan paling panas?|Which planet has the hottest surface?#Venus|Zuhrah|Venus;Merkurius|Utarid|Mercury;Mars|Marikh|Mars;Jupiter|Musytari|Jupiter
s3#Tubuh manusia dewasa umumnya punya berapa tulang?|Badan orang dewasa biasanya ada berapa tulang?|How many bones does an adult usually have?#206;150;300;412
i1#Salat Subuh berapa rakaat?|Solat Subuh berapa rakaat?|How many rak'ahs are in Fajr prayer?#2;3;4;1
i1#Salat Zuhur berapa rakaat?|Solat Zohor berapa rakaat?|How many rak'ahs are in Dhuhr prayer?#4;2;3;5
i1#Sebelum makan, umat Islam membaca?|Sebelum makan, umat Islam membaca?|What do Muslims say before eating?#Bismillah;Alhamdulillah;Astaghfirullah;Allahu Akbar
i1#Setelah makan, umat Islam mengucapkan?|Selepas makan, umat Islam mengucapkan?|What do Muslims say after eating?#Alhamdulillah;Bismillah;Assalamualaikum;Innalillahi
i1#Nabi terakhir?|Nabi terakhir?|Who is the last prophet?#Muhammad;Isa;Musa;Ibrahim
i1#Manusia pertama dan nabi pertama?|Manusia pertama dan nabi pertama?|Who was the first human and first prophet?#Adam;Nuh;Idris;Ibrahim
i1#Bersuci dengan air sebelum salat disebut?|Bersuci dengan air sebelum solat dipanggil?|Washing before prayer is called?#Wudu|Wuduk|Wudu;Tayamum|Tayamum|Tayammum;Azan|Azan|Adhan;Zakat
i1#Panggilan untuk salat disebut?|Seruan untuk solat dipanggil?|The call to prayer is called?#Azan|Azan|Adhan;Khotbah|Khutbah|Khutbah;Doa|Doa|Du'a;Takbiran|Takbir raya|Eid takbir
i1#Tempat ibadah umat Islam?|Tempat ibadat umat Islam?|Where do Muslims pray together?#Masjid|Masjid|Mosque;Gereja|Gereja|Church;Kuil|Kuil|Temple;Museum|Muzium|Museum
i1#Makan sebelum fajar saat berpuasa disebut?|Makan sebelum fajar ketika berpuasa dipanggil?|The meal before dawn when fasting is called?#Sahur|Sahur|Suhoor;Iftar;Kenduri|Kenduri|Feast;Akikah|Akikah|Aqiqah
i1#Hari raya setelah bulan Ramadan?|Hari raya selepas bulan Ramadan?|Which festival follows Ramadan?#Idulfitri|Aidilfitri|Eid al-Fitr;Iduladha|Aidiladha|Eid al-Adha;Maulid Nabi|Maulidur Rasul|Mawlid;Isra Mikraj|Israk Mikraj|Isra Mi'raj
i1#Salam umat Islam?|Ucapan salam umat Islam?|What greeting do Muslims use?#Assalamualaikum;Bismillah;Subhanallah;Insyaallah|Insya-Allah|In sha' Allah
i2#Rukun Islam yang pertama?|Rukun Islam yang pertama?|What is the first pillar of Islam?#Syahadat|Syahadah|Shahada;Salat|Solat|Salah;Zakat;Haji|Haji|Hajj
i2#Kota kelahiran Nabi Muhammad?|Kota kelahiran Nabi Muhammad?|Where was Prophet Muhammad born?#Makkah;Madinah;Taif;Yerusalem|Baitulmaqdis|Jerusalem
i2#Ibu Nabi Muhammad bernama?|Nama ibu Nabi Muhammad?|What was the name of Prophet Muhammad's mother?#Aminah;Khadijah;Halimah;Fatimah
i2#Ayah Nabi Muhammad bernama?|Nama bapa Nabi Muhammad?|What was the name of Prophet Muhammad's father?#Abdullah;Abu Talib;Abdul Muttalib;Hamzah
i2#Istri pertama Nabi Muhammad?|Isteri pertama Nabi Muhammad?|Who was Prophet Muhammad's first wife?#Khadijah;Aisyah|Aisyah|Aisha;Hafsah;Zainab
i2#Nabi yang ditelan ikan besar?|Nabi yang ditelan ikan besar?|Which prophet was swallowed by a big fish?#Yunus;Yusuf;Musa;Daud
i2#Nabi yang tongkatnya berubah menjadi ular?|Nabi yang tongkatnya bertukar menjadi ular?|Which prophet's staff turned into a snake?#Musa;Isa;Sulaiman;Nuh
i2#Nabi yang mengerti bahasa burung dan semut?|Nabi yang memahami bahasa burung dan semut?|Which prophet understood birds and ants?#Sulaiman;Ayub;Yunus;Ismail
i2#Bersuci dengan debu saat tidak ada air disebut?|Bersuci dengan debu apabila tiada air dipanggil?|Purifying with dust when there is no water is called?#Tayamum|Tayamum|Tayammum;Wudu|Wuduk|Wudu;Sujud;Itikaf|Iktikaf|I'tikaf
i2#Sumur di Makkah yang terkenal airnya?|Telaga di Makkah yang terkenal dengan airnya?|What is the famous well in Makkah?#Zamzam;Badar|Badar|Badr;Khaibar;Arafah
i3#Perpindahan Nabi dari Makkah ke Madinah disebut?|Perpindahan Nabi dari Makkah ke Madinah dipanggil?|The Prophet's move from Makkah to Madinah is called?#Hijrah|Hijrah|Hijra;Isra|Israk|Isra;Umrah;Tawaf
i3#Wahyu pertama turun di gua?|Wahyu pertama turun di gua?|In which cave did the first revelation come?#Hira;Tsur|Thur|Thawr;Kahfi|Kahfi|Al-Kahf;Uhud
i3#Khalifah setelah Abu Bakar?|Khalifah selepas Abu Bakar?|Who was caliph after Abu Bakr?#Umar bin Khattab;Utsman bin Affan|Uthman bin Affan|Uthman ibn Affan;Ali bin Abi Talib;Khalid bin al-Walid
i3#Bulan pertama kalender Hijriah?|Bulan pertama kalendar Hijrah?|What is the first month of the Hijri calendar?#Muharam|Muharam|Muharram;Ramadan;Syawal|Syawal|Shawwal;Rajab
i3#Muazin yang terkenal pada zaman Nabi?|Muazin yang terkenal pada zaman Nabi?|Who was the famous muezzin of the Prophet's time?#Bilal bin Rabah;Umar bin Khattab;Salman al-Farisi;Abu Hurairah
i3#Panglima yang membebaskan Yerusalem tahun 1187?|Panglima yang membebaskan Baitulmaqdis pada 1187?|Which leader retook Jerusalem in 1187?#Salahuddin al-Ayyubi;Khalid bin al-Walid;Tariq bin Ziyad;Muhammad al-Fatih
i3#Julukan Khalid bin al-Walid?|Gelaran Khalid bin al-Walid?|What was Khalid ibn al-Walid's title?#Pedang Allah|Pedang Allah|Sword of Allah;Singa Padang Pasir|Singa Padang Pasir|Desert Lion;As-Siddiq;Al-Faruq
i3#Mengelilingi Ka'bah tujuh kali disebut?|Mengelilingi Kaabah tujuh kali dipanggil?|Circling the Kaaba seven times is called?#Tawaf;Sai|Saie|Sa'i;Wukuf|Wukuf|Wuquf;Tahalul|Tahalul|Tahallul
i3#Berjalan antara Safa dan Marwah disebut?|Berjalan antara Safa dan Marwah dipanggil?|Walking between Safa and Marwah is called?#Sai|Saie|Sa'i;Tawaf;Wukuf|Wukuf|Wuquf;Ihram
i3#Surah yang tidak diawali Basmalah?|Surah yang tidak dimulai dengan Basmalah?|Which surah does not begin with the Basmalah?#At-Taubah;Al-Ikhlas;Yasin;Al-Mulk
b1#Bola masuk ke gawang berarti?|Bola masuk ke dalam gol bermaksud?|The ball goes fully into the goal. What is it?#Gol|Gol|A goal;Penalti|Penalti|A penalty;Offside|Ofsaid|Offside;Lemparan|Balingan|A throw-in
b1#Satu gol bernilai berapa?|Satu gol bernilai berapa?|How much is one goal worth?#1;2;3;5
b1#Pemain lapangan menendang bola dengan?|Pemain menendang bola dengan?|Players kick the ball with their?#Kaki|Kaki|Feet;Tangan|Tangan|Hands;Siku|Siku|Elbows;Punggung|Belakang badan|Backs
b1#Berapa tim bermain dalam satu pertandingan?|Berapa pasukan bermain dalam satu perlawanan?|How many teams play in one match?#2;3;4;1
b1#Alat yang ditiup wasit?|Alat yang ditiup pengadil?|What does the referee blow?#Peluit|Wisel|A whistle;Terompet|Trompet|A trumpet;Balon|Belon|A balloon;Suling|Seruling|A flute
b1#Kartu untuk peringatan?|Kad untuk amaran?|Which card is a warning?#Kuning|Kuning|Yellow;Merah|Merah|Red;Biru|Biru|Blue;Hitam|Hitam|Black
b1#Bentuk bola sepak?|Bentuk bola sepak?|What shape is a football?#Bulat|Bulat|Round;Kotak|Petak|Square;Segitiga|Segi tiga|Triangle;Pipih|Leper|Flat
b1#Tugas utama kiper?|Tugas utama penjaga gol?|What is the goalkeeper's main job?#Menjaga gawang|Menjaga gol|Guard the goal;Meniup peluit|Meniup wisel|Blow the whistle;Melatih tim|Melatih pasukan|Coach the team;Mencatat skor|Mencatat jaringan|Keep the score
b1#Kiper biasanya memakai apa di tangannya?|Penjaga gol biasanya memakai apa di tangan?|What does a goalkeeper wear on the hands?#Sarung tangan|Sarung tangan|Gloves;Jam tangan|Jam tangan|A watch;Kaus kaki|Stoking|Socks;Cincin|Cincin|Rings
b1#Pertandingan 2-1. Berapa gol semuanya?|Perlawanan 2-1. Berapa jumlah gol?|The score is 2-1. How many goals in total?#3;2;1;4
b1#Skor sama kuat disebut?|Keputusan sama jaringan dipanggil?|When both teams have equal goals it is a?#Seri|Seri|Draw;Menang|Menang|Win;Kalah|Kalah|Loss;Final|Akhir|Final
b1#Pemain yang tugasnya mencetak gol?|Pemain yang tugasnya menjaringkan gol?|Which player's main job is to score?#Penyerang|Penyerang|Striker;Kiper|Penjaga gol|Goalkeeper;Wasit|Pengadil|Referee;Bek|Pertahanan|Defender
b2#Jeda antara dua babak paling lama?|Rehat antara dua separuh masa paling lama?|Half-time lasts at most how long?#15 menit|15 minit|15 minutes;5 menit|5 minit|5 minutes;30 menit|30 minit|30 minutes;45 menit|45 minit|45 minutes
b2#Satu babak berapa menit?|Satu separuh masa berapa minit?|How long is one half?#45;30;40;60
b2#Perpanjangan waktu totalnya berapa menit?|Masa tambahan (dua bahagian) berjumlah berapa minit?|How many minutes is full extra time?#30;15;20;45
b2#Bola keluar garis gawang, terakhir kena bek. Dimulai dengan?|Bola keluar garisan gol, terakhir kena pertahanan. Dimulakan dengan?|A defender puts the ball over the goal line. What restarts play?#Tendangan sudut|Sepakan penjuru|Corner kick;Tendangan gawang|Sepakan gol|Goal kick;Lemparan ke dalam|Balingan ke dalam|Throw-in;Penalti|Penalti|Penalty
b2#Menang di liga biasanya dapat berapa poin?|Menang dalam liga biasanya mendapat berapa mata?|A league win is usually worth how many points?#3;1;2;4
b2#Seri di liga biasanya dapat berapa poin?|Seri dalam liga biasanya mendapat berapa mata?|A league draw is usually worth how many points?#1;0;2;3
b2#Piala Dunia diadakan setiap?|Piala Dunia diadakan setiap?|The World Cup is held every?#4 tahun|4 tahun|4 years;2 tahun|2 tahun|2 years;1 tahun|1 tahun|1 year;5 tahun|5 tahun|5 years
b2#Memasukkan bola ke gawang sendiri disebut?|Menjaringkan gol ke gawang sendiri dipanggil?|Scoring in your own goal is called?#Gol bunuh diri|Gol sendiri|An own goal;Hat-trick|Hatrik|A hat-trick;Offside|Ofsaid|Offside;Assist|Bantuan gol|An assist
b2#Umpan terakhir sebelum gol disebut?|Hantaran terakhir sebelum gol dipanggil?|The final pass before a goal is called?#Assist;Tackle|Terjahan|Tackle;Dribel|Gelecek|Dribble;Sundulan|Tandukan|Header
b2#Menyentuh bola dengan kepala disebut?|Menanduk bola dengan kepala dipanggil?|Playing the ball with your head is called a?#Sundulan|Tandukan|Header;Tendangan voli|Sepakan voli|Volley;Lemparan|Balingan|Throw;Tekel|Terjahan|Tackle
b3#Badan sepak bola dunia?|Badan bola sepak dunia?|What is football's world governing body?#FIFA;UEFA;AFC;IOC
b3#Konfederasi sepak bola Asia?|Konfederasi bola sepak Asia?|What is Asia's football confederation?#AFC;UEFA;CAF;CONCACAF
b3#Lebar gawang resmi antara dua tiang?|Lebar gol rasmi antara dua tiang?|How wide is a full-size goal?#7,32 m|7.32 m|7.32 m;5,00 m|5.00 m|5.00 m;8,50 m|8.50 m|8.50 m;6,40 m|6.40 m|6.40 m
b3#Tinggi gawang resmi?|Tinggi gol rasmi?|How high is a full-size goal?#2,44 m|2.44 m|2.44 m;2,00 m|2.00 m|2.00 m;3,05 m|3.05 m|3.05 m;2,75 m|2.75 m|2.75 m
b3#Stadion Camp Nou milik klub?|Stadium Camp Nou milik kelab?|Camp Nou is the home of?#Barcelona;Real Madrid;Valencia;Sevilla
b3#Stadion Old Trafford milik klub?|Stadium Old Trafford milik kelab?|Old Trafford is the home of?#Manchester United;Liverpool;Chelsea;Arsenal
b3#Stadion Anfield milik klub?|Stadium Anfield milik kelab?|Anfield is the home of?#Liverpool;Everton;Leeds United;Manchester City
b3#Pele bermain untuk tim nasional?|Pele bermain untuk pasukan kebangsaan?|Pelé played for which national team?#Brasil|Brazil|Brazil;Argentina;Portugal;Uruguay
b3#Piala Dunia 2010 diadakan di?|Piala Dunia 2010 diadakan di?|Where was the 2010 World Cup held?#Afrika Selatan|Afrika Selatan|South Africa;Brasil|Brazil|Brazil;Jerman|Jerman|Germany;Qatar
b3#Piala Dunia 2014 diadakan di?|Piala Dunia 2014 diadakan di?|Where was the 2014 World Cup held?#Brasil|Brazil|Brazil;Rusia|Rusia|Russia;Spanyol|Sepanyol|Spain;Meksiko|Mexico|Mexico`.trim().split('\n').map(l=>{const[a,q,o]=l.split('#');const t=x=>{const v=x.split('|');return v.length>1?v:[x,x,x]};return{c:a[0],l:+a[1],q:t(q),o:o.split(';').map(t)}});

// Soal dari daftar: pilihan salahnya diambil acak dari daftar yang sama, jadi susunannya selalu berbeda.
// [kategori+tingkat, pertanyaan id|ms|en dengan {} , daftar "isi=jawaban"]
[
['u2','Apa ibu kota {}?|Apakah ibu negara {}?|What is the capital of {}?','Malaysia=Kuala Lumpur;Thailand=Bangkok;Filipina|Filipina|the Philippines=Manila;Vietnam=Hanoi;Korea Selatan|Korea Selatan|South Korea=Seoul;Tiongkok|China|China=Beijing;Inggris|England|England=London;Italia|Itali|Italy=Roma|Rom|Rome;Spanyol|Sepanyol|Spain=Madrid;Jerman|Jerman|Germany=Berlin;Mesir|Mesir|Egypt=Kairo|Kaherah|Cairo;Arab Saudi|Arab Saudi|Saudi Arabia=Riyadh;Rusia|Rusia|Russia=Moskow|Moscow|Moscow'],
['u3','Apa ibu kota {}?|Apakah ibu negara {}?|What is the capital of {}?','Kanada|Kanada|Canada=Ottawa;Turki|Turkiye|Türkiye=Ankara;Selandia Baru|New Zealand|New Zealand=Wellington;Swiss|Switzerland|Switzerland=Bern;Brasil|Brazil|Brazil=Brasilia;Maroko|Maghribi|Morocco=Rabat;Pakistan=Islamabad;Kamboja|Kemboja|Cambodia=Phnom Penh;Laos=Vientiane;Portugal=Lisbon;Yunani|Greece|Greece=Athena|Athens|Athens;Norwegia|Norway|Norway=Oslo;Swedia|Sweden|Sweden=Stockholm;Finlandia|Finland|Finland=Helsinki;Polandia|Poland|Poland=Warsawa|Warsaw|Warsaw;Austria=Wina|Vienna|Vienna;Kenya=Nairobi;Iran=Teheran|Tehran|Tehran;Irak|Iraq|Iraq=Baghdad;Yordania|Jordan|Jordan=Amman;Qatar=Doha;Uzbekistan=Tashkent;Mongolia=Ulaanbaatar;Peru=Lima;Nepal=Kathmandu;Bangladesh=Dhaka'],
['u3','Apa mata uang {}?|Apakah mata wang {}?|What is the currency of {}?','Indonesia=Rupiah;Thailand=Baht;Jepang|Jepun|Japan=Yen;Korea Selatan|Korea Selatan|South Korea=Won;Vietnam=Dong;Tiongkok|China|China=Yuan;Arab Saudi|Arab Saudi|Saudi Arabia=Riyal;India=Rupee;Turki|Turkiye|Türkiye=Lira;Swiss|Switzerland|Switzerland=Franc;Polandia|Poland|Poland=Zloty;Kamboja|Kemboja|Cambodia=Riel'],
['s1','{} termasuk kelompok hewan apa?|{} tergolong dalam kumpulan haiwan apa?|Which animal group: {}?','Kucing|Kucing|cat=M;Elang|Helang|eagle=B;Ular|Ular|snake=R;Hiu|Jerung|shark=I;Semut|Semut|ant=S;Katak|Katak|frog=A;Bebek|Itik|duck=B;Buaya|Buaya|crocodile=R;Lebah|Lebah|bee=S;Kuda|Kuda|horse=M;Ikan mas|Ikan emas|goldfish=I;Kupu-kupu|Rama-rama|butterfly=S'],
['s2','{} termasuk kelompok hewan apa?|{} tergolong dalam kumpulan haiwan apa?|Which animal group: {}?','Paus|Ikan paus|whale=M;Lumba-lumba|Ikan lumba-lumba|dolphin=M;Penguin|Penguin|penguin=B;Kelelawar|Kelawar|bat=M;Penyu|Penyu|sea turtle=R;Salamander|Salamander|salamander=A;Komodo|Komodo|Komodo dragon=R;Kuda laut|Kuda laut|seahorse=I;Burung unta|Burung unta|ostrich=B;Belalang|Belalang|grasshopper=S;Pari|Pari|stingray=I;Nyamuk|Nyamuk|mosquito=S'],
['s2','Planet ke-{} dari Matahari?|Planet ke-{} dari Matahari?|Which planet is number {} from the Sun?','1=Merkurius|Utarid|Mercury;2=Venus|Zuhrah|Venus;3=Bumi|Bumi|Earth;4=Mars|Marikh|Mars;5=Jupiter|Musytari|Jupiter;6=Saturnus|Zuhal|Saturn;7=Uranus;8=Neptunus|Neptun|Neptune'],
['s3','Unsur dengan lambang {}?|Unsur dengan simbol {}?|Which element has the symbol {}?','H=Hidrogen|Hidrogen|Hydrogen;O=Oksigen|Oksigen|Oxygen;C=Karbon|Karbon|Carbon;N=Nitrogen;Fe=Besi|Besi|Iron;Ag=Perak|Perak|Silver;Cu=Tembaga|Kuprum|Copper;Na=Natrium|Natrium|Sodium;K=Kalium|Kalium|Potassium;Ca=Kalsium|Kalsium|Calcium;He=Helium;Ne=Neon;Mg=Magnesium;Al=Aluminium;Zn=Seng|Zink|Zinc;Pb=Timbal|Plumbum|Lead;Hg=Raksa|Merkuri|Mercury;Sn=Timah|Stanum|Tin;Cl=Klorin|Klorin|Chlorine;S=Belerang|Sulfur|Sulfur;P=Fosforus|Fosforus|Phosphorus'],
['i2','Apa arti nama surah {}?|Apakah maksud nama surah {}?|What does the surah name {} mean?','Al-Baqarah=Sapi betina|Lembu betina|The Cow;An-Naml=Semut|Semut|The Ants;An-Nahl=Lebah|Lebah|The Bees;Al-Ankabut=Laba-laba|Labah-labah|The Spider;Al-Fil=Gajah|Gajah|The Elephant;Asy-Syams=Matahari|Matahari|The Sun;Al-Qamar=Bulan|Bulan|The Moon;Al-Fajr=Fajar|Fajar|The Dawn;An-Nas=Manusia|Manusia|Mankind;An-Nur=Cahaya|Cahaya|The Light;Al-Hadid=Besi|Besi|Iron;Al-Qalam=Pena|Pena|The Pen'],
['i3','Surah nomor {} dalam Al-Qur\'an?|Surah nombor {} dalam Al-Quran?|Which surah is number {} in the Qur\'an?','3=Ali \'Imran;4=An-Nisa;10=Yunus;12=Yusuf;14=Ibrahim;18=Al-Kahf;19=Maryam;36=Yasin;55=Ar-Rahman;56=Al-Waqi\'ah;67=Al-Mulk;71=Nuh;78=An-Naba;93=Ad-Duha;97=Al-Qadr;103=Al-Asr;105=Al-Fil;108=Al-Kausar;110=An-Nasr;112=Al-Ikhlas;113=Al-Falaq;114=An-Nas'],
['b2','Klub {} berasal dari negara?|Kelab {} berasal dari negara?|Which country is the club {} from?','Real Madrid=ES;Atletico Madrid=ES;Liverpool=EN;Arsenal=EN;Chelsea=EN;Bayern München=DE;Borussia Dortmund=DE;Juventus=IT;AC Milan=IT;Napoli=IT;Paris Saint-Germain=FR;Ajax=NL;Benfica=PT;Porto=PT;Galatasaray=TR;Boca Juniors=AR;Flamengo=BR;Santos=BR;Persija=ID;Persib=ID;Johor Darul Ta\'zim=MY;Al-Hilal=SA'],
['b3','Juara Piala Dunia pria {}?|Juara Piala Dunia lelaki {}?|Who won the {} men\'s World Cup?','1966=EN;1970=BR;1978=AR;1982=IT;1986=AR;1994=BR;1998=FR;2002=BR;2006=IT;2010=ES;2014=DE']
].forEach(([a,q,list])=>{
 const S={M:'Mamalia|Mamalia|Mammal',B:'Burung|Burung|Bird',R:'Reptil|Reptilia|Reptile',I:'Ikan|Ikan|Fish',S:'Serangga|Serangga|Insect',A:'Amfibi|Amfibia|Amphibian'},N={ES:'Spanyol|Sepanyol|Spain',EN:'Inggris|England|England',DE:'Jerman|Jerman|Germany',IT:'Italia|Itali|Italy',FR:'Prancis|Perancis|France',NL:'Belanda|Belanda|Netherlands',PT:'Portugal',TR:'Turki|Turkiye|Türkiye',AR:'Argentina',BR:'Brasil|Brazil|Brazil',ID:'Indonesia',MY:'Malaysia',SA:'Arab Saudi|Arab Saudi|Saudi Arabia'};
 const t=x=>{const v=x.split('|');return v.length>1?v:[x,x,x]},it=list.split(';').map(x=>{const[k,v]=x.split('=');return[t(k),t((a[0]=='b'?N[v]:/^s[12]$/.test(a)?S[v]:0)||v)]}),pool=[...new Map(it.map(x=>[x[1][2],x[1]])).values()],Q=t(q);
 for(const[k,v]of it)BANK.push({c:a[0],l:+a[1],q:Q.map((x,i)=>x.replace('{}',k[i])),get o(){const r=pool.filter(p=>p[2]!=v[2]);for(let i=r.length;i>1;){const j=Math.random()*i--|0;[r[i],r[j]]=[r[j],r[i]]}return[v,...r.slice(0,3)]}})});
