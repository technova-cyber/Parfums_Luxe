INSERT OR IGNORE INTO admins(username,pass_hash,role,default_pw) VALUES('admin','pbkdf2$100000$ONKrulwXEIWQ+VLmvpmDzA==$J4MOROgllE0iuwvrRFkt5LDQmHnhku0+1iUn0nP3faw=','owner',1);
INSERT OR IGNORE INTO settings(key,value) VALUES('store_name_ar','عطور الفخامة');
INSERT OR IGNORE INTO settings(key,value) VALUES('store_name_fr','Parfums de Luxe');
INSERT OR IGNORE INTO settings(key,value) VALUES('tagline_ar','عطور أصلية · روائح فاخرة · هدايا لا تُنسى');
INSERT OR IGNORE INTO settings(key,value) VALUES('tagline_fr','Parfums authentiques · Fragrances de luxe · Cadeaux inoubliables');
INSERT OR IGNORE INTO settings(key,value) VALUES('whatsapp','213698935571');
INSERT OR IGNORE INTO settings(key,value) VALUES('facebook1','https://facebook.com/nadir.ouaddah');
INSERT OR IGNORE INTO settings(key,value) VALUES('facebook2','https://facebook.com/ouaddah.nadir.21');
INSERT OR IGNORE INTO settings(key,value) VALUES('youtube','https://youtube.com/@ouaddahnadir');
INSERT OR IGNORE INTO settings(key,value) VALUES('tiktok','https://www.tiktok.com/@ouaddahnadir1');
INSERT OR IGNORE INTO settings(key,value) VALUES('email','');
INSERT OR IGNORE INTO settings(key,value) VALUES('address_ar','');
INSERT OR IGNORE INTO settings(key,value) VALUES('address_fr','');
INSERT OR IGNORE INTO settings(key,value) VALUES('currency','DZD');
INSERT OR IGNORE INTO settings(key,value) VALUES('home_enabled','1');
INSERT OR IGNORE INTO settings(key,value) VALUES('office_enabled','1');
INSERT OR IGNORE INTO settings(key,value) VALUES('default_home_price','600');
INSERT OR IGNORE INTO settings(key,value) VALUES('default_office_price','400');
INSERT OR IGNORE INTO settings(key,value) VALUES('free_over','20000');
INSERT OR IGNORE INTO settings(key,value) VALUES('low_stock','5');
INSERT OR IGNORE INTO settings(key,value) VALUES('color_gold','#d4af37');
INSERT OR IGNORE INTO settings(key,value) VALUES('autoplay_ms','5500');
INSERT OR IGNORE INTO categories(id,name_ar,name_fr,image,sort) VALUES(1,'عطور رجالية','Parfums Homme','/img/products/p01.svg',0);
INSERT OR IGNORE INTO categories(id,name_ar,name_fr,image,sort) VALUES(2,'عطور نسائية','Parfums Femme','/img/products/p02.svg',1);
INSERT OR IGNORE INTO categories(id,name_ar,name_fr,image,sort) VALUES(3,'عطور شرقية وعود','Orientaux & Oud','/img/products/p03.svg',2);
INSERT OR IGNORE INTO categories(id,name_ar,name_fr,image,sort) VALUES(4,'أطقم هدايا','Coffrets Cadeaux','/img/products/p04.svg',3);
INSERT OR IGNORE INTO categories(id,name_ar,name_fr,image,sort) VALUES(5,'مستحضرات التجميل','Cosmétiques','/img/products/p05.svg',4);
INSERT OR IGNORE INTO categories(id,name_ar,name_fr,image,sort) VALUES(6,'مسك وزيوت عطرية','Musc & Huiles','/img/products/p06.svg',5);
INSERT OR IGNORE INTO products(id,name_ar,name_fr,desc_ar,desc_fr,brand,category_id,size_ml,gender,notes,price,sale_price,cost,stock,image,images,featured,bestseller,active,is_demo) VALUES(1,'ليل الجزائر','Nuit d''Alger','ليل الجزائر من Maison Noor. تركيبة فاخرة وثبات طويل، مثالية للمناسبات والهدايا. (منتج تجريبي قابل للتعديل من لوحة التحكم)','Nuit d''Alger par Maison Noor. Composition luxueuse et longue tenue, idéal pour les occasions et les cadeaux. (Produit de démonstration modifiable depuis l''administration)','Maison Noor',1,100,'رجالي','برغموت، لافندر · خشب الأرز · عنبر',14500,12900,7975,24,'/img/products/p01.svg','["/img/products/p01.svg"]',1,1,1,1);
INSERT OR IGNORE INTO products(id,name_ar,name_fr,desc_ar,desc_fr,brand,category_id,size_ml,gender,notes,price,sale_price,cost,stock,image,images,featured,bestseller,active,is_demo) VALUES(2,'وردة الذهب','Rose d''Or','وردة الذهب من Maison Noor. تركيبة فاخرة وثبات طويل، مثالية للمناسبات والهدايا. (منتج تجريبي قابل للتعديل من لوحة التحكم)','Rose d''Or par Maison Noor. Composition luxueuse et longue tenue, idéal pour les occasions et les cadeaux. (Produit de démonstration modifiable depuis l''administration)','Maison Noor',2,75,'نسائي','وردة دمشقية · ياسمين · مسك أبيض',16800,NULL,9240,18,'/img/products/p02.svg','["/img/products/p02.svg"]',1,1,1,1);
INSERT OR IGNORE INTO products(id,name_ar,name_fr,desc_ar,desc_fr,brand,category_id,size_ml,gender,notes,price,sale_price,cost,stock,image,images,featured,bestseller,active,is_demo) VALUES(3,'عود الملوك','Oud Royal','عود الملوك من Atelier Sahra. تركيبة فاخرة وثبات طويل، مثالية للمناسبات والهدايا. (منتج تجريبي قابل للتعديل من لوحة التحكم)','Oud Royal par Atelier Sahra. Composition luxueuse et longue tenue, idéal pour les occasions et les cadeaux. (Produit de démonstration modifiable depuis l''administration)','Atelier Sahra',3,50,'للجنسين','عود كمبودي · زعفران · صندل',28000,24500,15400,9,'/img/products/p03.svg','["/img/products/p03.svg"]',1,1,1,1);
INSERT OR IGNORE INTO products(id,name_ar,name_fr,desc_ar,desc_fr,brand,category_id,size_ml,gender,notes,price,sale_price,cost,stock,image,images,featured,bestseller,active,is_demo) VALUES(4,'طقم الأناقة','Coffret Élégance','طقم الأناقة من Maison Noor. تركيبة فاخرة وثبات طويل، مثالية للمناسبات والهدايا. (منتج تجريبي قابل للتعديل من لوحة التحكم)','Coffret Élégance par Maison Noor. Composition luxueuse et longue tenue, idéal pour les occasions et les cadeaux. (Produit de démonstration modifiable depuis l''administration)','Maison Noor',4,NULL,'هدية','عطر 100 مل + معطر جسم + علبة فاخرة',32000,27900,17600,12,'/img/products/p04.svg','["/img/products/p04.svg"]',1,0,1,1);
INSERT OR IGNORE INTO products(id,name_ar,name_fr,desc_ar,desc_fr,brand,category_id,size_ml,gender,notes,price,sale_price,cost,stock,image,images,featured,bestseller,active,is_demo) VALUES(5,'أحمر شفاه مخمل','Rouge Velours','أحمر شفاه مخمل من Éclat. تركيبة فاخرة وثبات طويل، مثالية للمناسبات والهدايا. (منتج تجريبي قابل للتعديل من لوحة التحكم)','Rouge Velours par Éclat. Composition luxueuse et longue tenue, idéal pour les occasions et les cadeaux. (Produit de démonstration modifiable depuis l''administration)','Éclat',5,NULL,'نسائي','لون أحمر عميق · ثبات طويل',3200,NULL,1760,60,'/img/products/p05.svg','["/img/products/p05.svg"]',0,1,1,1);
INSERT OR IGNORE INTO products(id,name_ar,name_fr,desc_ar,desc_fr,brand,category_id,size_ml,gender,notes,price,sale_price,cost,stock,image,images,featured,bestseller,active,is_demo) VALUES(6,'مسك الطهارة','Musc Blanc','مسك الطهارة من Atelier Sahra. تركيبة فاخرة وثبات طويل، مثالية للمناسبات والهدايا. (منتج تجريبي قابل للتعديل من لوحة التحكم)','Musc Blanc par Atelier Sahra. Composition luxueuse et longue tenue, idéal pour les occasions et les cadeaux. (Produit de démonstration modifiable depuis l''administration)','Atelier Sahra',6,12,'للجنسين','زيت عطري مركز بدون كحول',4800,3900,2640,40,'/img/products/p06.svg','["/img/products/p06.svg"]',0,0,1,1);
INSERT OR IGNORE INTO products(id,name_ar,name_fr,desc_ar,desc_fr,brand,category_id,size_ml,gender,notes,price,sale_price,cost,stock,image,images,featured,bestseller,active,is_demo) VALUES(7,'أسود أنيق','Noir Élégant','أسود أنيق من Maison Noor. تركيبة فاخرة وثبات طويل، مثالية للمناسبات والهدايا. (منتج تجريبي قابل للتعديل من لوحة التحكم)','Noir Élégant par Maison Noor. Composition luxueuse et longue tenue, idéal pour les occasions et les cadeaux. (Produit de démonstration modifiable depuis l''administration)','Maison Noor',1,100,'رجالي','فلفل أسود · جلد · باتشولي',17500,NULL,9625,15,'/img/products/p07.svg','["/img/products/p07.svg"]',0,1,1,1);
INSERT OR IGNORE INTO products(id,name_ar,name_fr,desc_ar,desc_fr,brand,category_id,size_ml,gender,notes,price,sale_price,cost,stock,image,images,featured,bestseller,active,is_demo) VALUES(8,'بنفسج السهرة','Violette du Soir','بنفسج السهرة من Éclat. تركيبة فاخرة وثبات طويل، مثالية للمناسبات والهدايا. (منتج تجريبي قابل للتعديل من لوحة التحكم)','Violette du Soir par Éclat. Composition luxueuse et longue tenue, idéal pour les occasions et les cadeaux. (Produit de démonstration modifiable depuis l''administration)','Éclat',2,80,'نسائي','بنفسج · فانيليا · مسك',15200,13400,8360,20,'/img/products/p08.svg','["/img/products/p08.svg"]',1,0,1,1);
INSERT OR IGNORE INTO products(id,name_ar,name_fr,desc_ar,desc_fr,brand,category_id,size_ml,gender,notes,price,sale_price,cost,stock,image,images,featured,bestseller,active,is_demo) VALUES(9,'كريم الورد الفاخر','Crème Rose Précieuse','كريم الورد الفاخر من Éclat. تركيبة فاخرة وثبات طويل، مثالية للمناسبات والهدايا. (منتج تجريبي قابل للتعديل من لوحة التحكم)','Crème Rose Précieuse par Éclat. Composition luxueuse et longue tenue, idéal pour les occasions et les cadeaux. (Produit de démonstration modifiable depuis l''administration)','Éclat',5,NULL,'نسائي','ترطيب عميق · مستخلص الورد',5600,NULL,3080,30,'/img/products/p09.svg','["/img/products/p09.svg"]',0,0,1,1);
INSERT OR IGNORE INTO products(id,name_ar,name_fr,desc_ar,desc_fr,brand,category_id,size_ml,gender,notes,price,sale_price,cost,stock,image,images,featured,bestseller,active,is_demo) VALUES(10,'ذهب شرقي','Or Oriental','ذهب شرقي من Atelier Sahra. تركيبة فاخرة وثبات طويل، مثالية للمناسبات والهدايا. (منتج تجريبي قابل للتعديل من لوحة التحكم)','Or Oriental par Atelier Sahra. Composition luxueuse et longue tenue, idéal pour les occasions et les cadeaux. (Produit de démonstration modifiable depuis l''administration)','Atelier Sahra',3,60,'للجنسين','عنبر · بخور · ورد طائفي',21000,18900,11550,14,'/img/products/p10.svg','["/img/products/p10.svg"]',1,0,1,1);
INSERT OR IGNORE INTO products(id,name_ar,name_fr,desc_ar,desc_fr,brand,category_id,size_ml,gender,notes,price,sale_price,cost,stock,image,images,featured,bestseller,active,is_demo) VALUES(11,'عنبر الصحراء','Ambre du Désert','عنبر الصحراء من Atelier Sahra. تركيبة فاخرة وثبات طويل، مثالية للمناسبات والهدايا. (منتج تجريبي قابل للتعديل من لوحة التحكم)','Ambre du Désert par Atelier Sahra. Composition luxueuse et longue tenue, idéal pour les occasions et les cadeaux. (Produit de démonstration modifiable depuis l''administration)','Atelier Sahra',6,12,'للجنسين','عنبر ناعم · فانيليا · عود خفيف',5200,NULL,2860,35,'/img/products/p11.svg','["/img/products/p11.svg"]',0,1,1,1);
INSERT OR IGNORE INTO products(id,name_ar,name_fr,desc_ar,desc_fr,brand,category_id,size_ml,gender,notes,price,sale_price,cost,stock,image,images,featured,bestseller,active,is_demo) VALUES(12,'طقم الورد','Coffret Rose','طقم الورد من Maison Noor. تركيبة فاخرة وثبات طويل، مثالية للمناسبات والهدايا. (منتج تجريبي قابل للتعديل من لوحة التحكم)','Coffret Rose par Maison Noor. Composition luxueuse et longue tenue, idéal pour les occasions et les cadeaux. (Produit de démonstration modifiable depuis l''administration)','Maison Noor',4,NULL,'هدية','عطر نسائي + كريم + أحمر شفاه',26500,23900,14575,10,'/img/products/p12.svg','["/img/products/p12.svg"]',1,0,1,1);
INSERT OR IGNORE INTO slides(id,image,title_ar,title_fr,sub_ar,sub_fr,btn_ar,btn_fr,link,sort,active) VALUES(1,'/img/slides/s1.svg','فخامة تدوم','Le luxe qui dure','أرقى العطور الأصلية بين يديك مع توصيل إلى جميع الولايات','Les plus beaux parfums authentiques livrés dans toutes les wilayas','تسوّق العطور','Voir les parfums','/shop.html',0,1);
INSERT OR IGNORE INTO slides(id,image,title_ar,title_fr,sub_ar,sub_fr,btn_ar,btn_fr,link,sort,active) VALUES(2,'/img/slides/s2.svg','جمالك يبدأ هنا','Votre beauté commence ici','مستحضرات تجميل وعطور نسائية بلمسة من الأناقة','Cosmétiques et parfums femme avec une touche d''élégance','اكتشفي المجموعة','Découvrir','/shop.html?cat=2',1,1);
INSERT OR IGNORE INTO slides(id,image,title_ar,title_fr,sub_ar,sub_fr,btn_ar,btn_fr,link,sort,active) VALUES(3,'/img/slides/s3.svg','عبق الشرق','Le souffle de l''Orient','عود وعنبر ومسك بأصالة الشرق','Oud, ambre et musc dans la plus pure tradition','العطور الشرقية','Parfums orientaux','/shop.html?cat=3',2,1);
INSERT OR IGNORE INTO slides(id,image,title_ar,title_fr,sub_ar,sub_fr,btn_ar,btn_fr,link,sort,active) VALUES(4,'/img/slides/s4.svg','هدية تُدهش من تحب','Le cadeau qui émerveille','أطقم هدايا فاخرة بتغليف أنيق','Coffrets cadeaux luxueux avec emballage élégant','أطقم الهدايا','Coffrets cadeaux','/shop.html?cat=4',3,1);
INSERT OR IGNORE INTO pages(slug,title_ar,title_fr,body_ar,body_fr) VALUES('about','من نحن','À propos','نحن متجر متخصص في العطور الأصلية والروائح الفاخرة ومنتجات التجميل والهدايا.

نختار منتجاتنا بعناية ونوصلها إلى بابك في مختلف الولايات مع الدفع عند الاستلام.','Nous sommes une boutique spécialisée dans les parfums authentiques, les fragrances de luxe, les cosmétiques et les cadeaux.

Nos produits sont sélectionnés avec soin et livrés chez vous dans toutes les wilayas, avec paiement à la livraison.');
INSERT OR IGNORE INTO pages(slug,title_ar,title_fr,body_ar,body_fr) VALUES('faq','الأسئلة الشائعة','FAQ','كيف أطلب؟
أضف المنتجات إلى السلة، ثم أكمل بياناتك واختر الولاية والبلدية وطريقة التوصيل.

كيف أدفع؟
الدفع عند الاستلام فقط.

كم تستغرق مدة التوصيل؟
تختلف حسب الولاية، وسنؤكد لك المدة عند الاتصال بك.

كيف أتتبع طلبي؟
من صفحة تتبع الطلبية باستعمال رقم الطلب ورقم هاتفك.','Comment commander ?
Ajoutez vos produits au panier, puis renseignez vos informations, wilaya, commune et mode de livraison.

Comment payer ?
Paiement à la livraison uniquement.

Quel délai de livraison ?
Il varie selon la wilaya ; nous vous le confirmerons par téléphone.

Comment suivre ma commande ?
Depuis la page de suivi avec votre numéro de commande et votre téléphone.');
INSERT OR IGNORE INTO pages(slug,title_ar,title_fr,body_ar,body_fr) VALUES('privacy','سياسة الخصوصية','Confidentialité','نستخدم بياناتك (الاسم والهاتف والعنوان) فقط لمعالجة طلبك وتوصيله، ولا نبيعها ولا نشاركها إلا مع شركة التوصيل.','Vos données (nom, téléphone, adresse) servent uniquement au traitement et à la livraison de votre commande. Elles ne sont jamais vendues.');
INSERT OR IGNORE INTO pages(slug,title_ar,title_fr,body_ar,body_fr) VALUES('terms','شروط الاستخدام','Conditions d''utilisation','بإرسال الطلب تؤكد صحة بياناتك وتوافق على استقبال مكالمة تأكيد من المتجر. الأسعار قابلة للتعديل دون إشعار مسبق.','En passant commande, vous certifiez l''exactitude de vos informations et acceptez un appel de confirmation. Les prix peuvent changer sans préavis.');
INSERT OR IGNORE INTO pages(slug,title_ar,title_fr,body_ar,body_fr) VALUES('delivery','التوصيل والاسترجاع','Livraison et retours','التوصيل إلى المنزل أو إلى مكتب شركة التوصيل حسب الولاية. تظهر تكلفة التوصيل قبل تأكيد الطلب. يمكنك فحص المنتج عند الاستلام، وتُقبل طلبات الاسترجاع وفق شروط المتجر.','Livraison à domicile ou au bureau du transporteur selon la wilaya. Les frais sont affichés avant la confirmation. Vous pouvez vérifier le produit à la réception ; les retours sont acceptés selon nos conditions.');
