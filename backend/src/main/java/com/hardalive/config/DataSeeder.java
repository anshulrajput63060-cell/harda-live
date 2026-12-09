package com.hardalive.config;

import com.hardalive.common.Slugs;
import com.hardalive.domain.AdPosition;
import com.hardalive.domain.Advertisement;
import com.hardalive.domain.Article;
import com.hardalive.domain.ArticleStatus;
import com.hardalive.domain.Category;
import com.hardalive.domain.Clinic;
import com.hardalive.domain.Doctor;
import com.hardalive.domain.DoctorTiming;
import com.hardalive.domain.Event;
import com.hardalive.domain.EventType;
import com.hardalive.domain.PageView;
import com.hardalive.domain.Permission;
import com.hardalive.domain.Role;
import com.hardalive.domain.SiteSettings;
import com.hardalive.domain.Specialisation;
import com.hardalive.domain.Tag;
import com.hardalive.domain.User;
import com.hardalive.repo.AdvertisementRepository;
import com.hardalive.repo.ArticleRepository;
import com.hardalive.repo.CategoryRepository;
import com.hardalive.repo.ClinicRepository;
import com.hardalive.repo.DoctorRepository;
import com.hardalive.repo.EventRepository;
import com.hardalive.repo.NewsletterSubscriberRepository;
import com.hardalive.repo.PageViewRepository;
import com.hardalive.repo.PermissionRepository;
import com.hardalive.repo.RoleRepository;
import com.hardalive.repo.SiteSettingsRepository;
import com.hardalive.repo.SpecialisationRepository;
import com.hardalive.repo.TagRepository;
import com.hardalive.repo.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

/**
 * Creates the RBAC baseline and, when app.seed-demo.enabled=true, a set of
 * clearly fictional demo stories so the portal is not empty on first run.
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;
    private final CategoryRepository categoryRepository;
    private final ArticleRepository articleRepository;
    private final TagRepository tagRepository;
    private final SpecialisationRepository specialisationRepository;
    private final DoctorRepository doctorRepository;
    private final ClinicRepository clinicRepository;
    private final EventRepository eventRepository;
    private final AdvertisementRepository advertisementRepository;
    private final SiteSettingsRepository siteSettingsRepository;
    private final NewsletterSubscriberRepository newsletterSubscriberRepository;
    private final PageViewRepository pageViewRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed-demo.enabled:true}")
    private boolean seedDemo;

    public DataSeeder(UserRepository userRepository, RoleRepository roleRepository,
                      PermissionRepository permissionRepository, CategoryRepository categoryRepository,
                      ArticleRepository articleRepository, TagRepository tagRepository,
                      SpecialisationRepository specialisationRepository, DoctorRepository doctorRepository,
                      ClinicRepository clinicRepository, EventRepository eventRepository,
                      AdvertisementRepository advertisementRepository, SiteSettingsRepository siteSettingsRepository,
                      NewsletterSubscriberRepository newsletterSubscriberRepository,
                      PageViewRepository pageViewRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.permissionRepository = permissionRepository;
        this.categoryRepository = categoryRepository;
        this.articleRepository = articleRepository;
        this.tagRepository = tagRepository;
        this.specialisationRepository = specialisationRepository;
        this.doctorRepository = doctorRepository;
        this.clinicRepository = clinicRepository;
        this.eventRepository = eventRepository;
        this.advertisementRepository = advertisementRepository;
        this.siteSettingsRepository = siteSettingsRepository;
        this.newsletterSubscriberRepository = newsletterSubscriberRepository;
        this.pageViewRepository = pageViewRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        seedRbac();
        User admin = seedUsers();
        seedSettings();
        if (!seedDemo || articleRepository.count() > 0) {
            return;
        }
        log.info("Seeding demo content (set SEED_DEMO=false to disable)");
        List<Category> categories = seedCategories();
        User editor = userRepository.findByEmailIgnoreCase("editor@hardalive.in").orElse(admin);
        seedArticles(categories, editor);
        seedDoctors();
        seedEvents();
        seedAds();
        seedTraffic();
        seedNewsletter();
    }

    private void seedRbac() {
        String[][] permissions = {
                {"ARTICLE_CREATE", "खबर लिखना और संपादित करना"},
                {"ARTICLE_PUBLISH", "खबर प्रकाशित करना"},
                {"ARTICLE_DELETE", "खबर हटाना"},
                {"CATEGORY_MANAGE", "श्रेणी प्रबंधन"},
                {"MEDIA_MANAGE", "मीडिया प्रबंधन"},
                {"DOCTOR_MANAGE", "डॉक्टर प्रबंधन"},
                {"EVENT_MANAGE", "कार्यक्रम प्रबंधन"},
                {"USER_MANAGE", "उपयोगकर्ता प्रबंधन"},
                {"ENQUIRY_MANAGE", "पूछताछ प्रबंधन"},
                {"SETTINGS_MANAGE", "वेबसाइट सेटिंग्स"},
                {"AD_MANAGE", "विज्ञापन प्रबंधन"}
        };
        for (String[] row : permissions) {
            if (permissionRepository.findByCode(row[0]).isEmpty()) {
                permissionRepository.save(new Permission(row[0], row[1]));
            }
        }

        createRole("SUPER_ADMIN", "पूर्ण नियंत्रण", List.of("*"));
        createRole("ADMIN", "वेबसाइट प्रशासन", List.of("*"));
        createRole("EDITOR", "संपादकीय समीक्षा और प्रकाशन",
                List.of("ARTICLE_CREATE", "ARTICLE_PUBLISH", "ARTICLE_DELETE", "CATEGORY_MANAGE",
                        "MEDIA_MANAGE", "EVENT_MANAGE", "ENQUIRY_MANAGE"));
        createRole("REPORTER", "रिपोर्टिंग", List.of("ARTICLE_CREATE", "MEDIA_MANAGE"));
        createRole("CONTRIBUTOR", "योगदान", List.of("ARTICLE_CREATE"));
    }

    private void createRole(String name, String description, List<String> permissionCodes) {
        Role role = roleRepository.findByName(name).orElseGet(() -> roleRepository.save(new Role(name, description)));
        for (String code : permissionCodes) {
            if ("*".equals(code) && role.getPermissions().size() >= 11) {
                continue;
            }
            if ("*".equals(code)) {
                permissionRepository.findAll().forEach(permission -> role.getPermissions().add(permission));
            } else {
                permissionRepository.findByCode(code).ifPresent(permission -> role.getPermissions().add(permission));
            }
        }
        roleRepository.save(role);
    }

    private User seedUsers() {
        User admin = userRepository.findByEmailIgnoreCase("admin@hardalive.in").orElseGet(() -> {
            User user = new User();
            user.setName("संपादक (सुपर एडमिन)");
            user.setEmail("admin@hardalive.in");
            user.setPassword(passwordEncoder.encode("Admin@12345"));
            user.setPhone("+91 75700 11223");
            user.setBio("हरदा लाइव के संस्थापक संपादक। स्थानीय पत्रकारिता में 15 वर्षों का अनुभव।");
            return user;
        });
        roleRepository.findByName("SUPER_ADMIN").ifPresent(admin::addRole);
        admin = userRepository.save(admin);

        if (userRepository.findByEmailIgnoreCase("editor@hardalive.in").isEmpty()) {
            User editor = new User();
            editor.setName("वरिष्ठ संपादक");
            editor.setEmail("editor@hardalive.in");
            editor.setPassword(passwordEncoder.encode("Editor@12345"));
            roleRepository.findByName("EDITOR").ifPresent(editor::addRole);
            userRepository.save(editor);
        }
        return admin;
    }

    private void seedSettings() {
        SiteSettings settings = siteSettingsRepository.findFirstByOrderByIdAsc().orElseGet(SiteSettings::new);
        if (settings.getSiteName() == null) {
            settings.setSiteName("हरदा लाइव");
        }
        settings.setSiteNameEn("Harda Live");
        settings.setTagline("हरदा की हर खबर, सबसे पहले");
        settings.setContactEmail("sampark@hardalive.in");
        settings.setContactPhone("+91 75700 11223");
        settings.setAddress("प्रेस कॉलोनी, हरदा, मध्य प्रदेश — 461331");
        settings.setFacebookUrl("https://facebook.com/hardalive");
        settings.setTwitterUrl("https://twitter.com/hardalive");
        settings.setInstagramUrl("https://instagram.com/hardalive");
        settings.setYoutubeUrl("https://youtube.com/@hardalive");
        settings.setWhatsappNumber("917570011223");
        settings.setFooterText("हरदा लाइव हरदा जिले का स्वतंत्र डिजिटल समाचार मंच है — सत्यापित खबरें, बिना शोर।");
        settings.setSeoTitle("हरदा लाइव — हरदा की हर खबर, सबसे पहले");
        settings.setSeoDescription("हरदा जिले की ताज़ा खबरें, गतिविधियाँ, खेल और सत्यापित डॉक्टर जानकारी — हरदा लाइव पर, सबसे पहले।");
        settings.setMapEmbedUrl("https://www.openstreetmap.org/export/embed.html?bbox=77.05%2C22.30%2C77.13%2C22.36&layer=mapnik&marker=22.3317%2C77.0900");
        siteSettingsRepository.save(settings);
    }

    private List<Category> seedCategories() {
        String[][] data = {
                {"स्थानीय समाचार", "Local News", "local", "हरदा शहर और आसपास के क्षेत्रों की खबरें"},
                {"ब्रेकिंग न्यूज़", "Breaking News", "breaking", "तुरंत प्रकाशित होने वाली बड़ी खबरें"},
                {"राजनीति", "Politics", "politics", "राजनीतिक गतिविधियाँ और जनप्रतिनिधियों की खबरें"},
                {"शिक्षा", "Education", "education", "स्कूल, कॉलेज और परीक्षा संबंधी अपडेट"},
                {"व्यापार", "Business", "business", "व्यापार, बाजार और उद्योग की खबरें"},
                {"क्राइम एंड सेफ्टी", "Crime & Safety", "crime", "अपराध, सुरक्षा और पुलिस की कार्रवाई"},
                {"स्वास्थ्य", "Health", "health", "स्वास्थ्य सेवाएँ, अस्पताल और जागरूकता"},
                {"सरकारी अपडेट", "Government Updates", "government", "प्रशासनिक आदेश और योजनाएँ"},
                {"कृषि", "Agriculture", "agriculture", "फसल, मंडी और किसान कल्याण"},
                {"मौसम", "Weather", "weather", "मौसम पूर्वानुमान और अलर्ट"},
                {"जन समस्याएँ", "Public Issues", "public-issues", "जनता की समस्याएँ और समाधान"},
                {"खेल", "Sports", "sports", "क्रिकेट, फुटबॉल और स्थानीय टूर्नामेंट"},
                {"घोषणाएँ", "Announcements", "announcements", "महत्वपूर्ण सार्वजनिक सूचनाएँ"}
        };
        List<Category> categories = new ArrayList<>();
        int order = 1;
        for (String[] row : data) {
            Category category = categoryRepository.findBySlug(row[2]).orElseGet(Category::new);
            category.setName(row[0]);
            category.setNameEn(row[1]);
            category.setSlug(row[2]);
            category.setDescription(row[3]);
            category.setSortOrder(order++);
            categories.add(categoryRepository.save(category));
        }
        return categories;
    }

    private Category category(List<Category> categories, String slug) {
        return categories.stream().filter(item -> item.getSlug().equals(slug)).findFirst()
                .orElse(categories.get(0));
    }

    private Tag tag(String name) {
        String slug = Slugs.slugify(name);
        return tagRepository.findBySlug(slug).orElseGet(() -> tagRepository.save(new Tag(name, slug)));
    }

    private void seedArticles(List<Category> categories, User author) {
        LocalDateTime now = LocalDateTime.now();
        seedArticle(categories, author, "हरदा में नए बस स्टैंड का लोकार्पण, 12 मार्गों पर शुरू होगी सिटी बस सेवा",
                "local", "नगर पालिका और परिवहन विभाग की संयुक्त पहल से शहर में नई सिटी बस सेवा शुरू होगी। पहले चरण में 12 मार्गों पर 18 बसें चलेंगी।",
                "<p>हरदा शहर में लंबे समय से चली आ रही सार्वजनिक परिवहन की समस्या का समाधान अब जल्द होने वाला है। नगर पालिका और परिवहन विभाग ने संयुक्त रूप से नई सिटी बस सेवा की योजना को मंजूरी दी है।</p>"
                        + "<p>पहले चरण में शहर के 12 प्रमुख मार्गों पर 18 बसें चलाई जाएँगी। बस स्टैंड से रेलवे स्टेशन, जिला अस्पताल, कलेक्ट्रेट और बस स्टैंड तक नियमित सेवा उपलब्ध रहेगी।</p>"
                        + "<h2>किराया और समय</h2>"
                        + "<p>अधिकारियों के अनुसार न्यूनतम किराया 10 रुपये और अधिकतम 25 रुपये निर्धारित किया गया है। बसें सुबह 7 बजे से रात 9 बजे तक हर 20 मिनट में चलेंगी। छात्रों और वरिष्ठ नागरिकों के लिए रियायत पर विचार चल रहा है।</p>"
                        + "<p>स्थानीय निवासियों ने इस पहल का स्वागत किया है। व्यापारियों का कहना है कि इससे बाजार क्षेत्र में पार्किंग और जाम की समस्या कम होगी।</p>",
                "/images/news/town-hero.jpg", true, true, 4820, 0, List.of("हरदा", "परिवहन", "नगरपालिका", "सिटी बस"), true);
        seedArticle(categories, author, "जिले के 42 सरकारी स्कूलों में शुरू हुई स्मार्ट क्लास, डिजिटल बोर्ड से पढ़ाई",
                "education", "शिक्षा विभाग ने जिले के 42 स्कूलों में स्मार्ट क्लास कक्ष शुरू किए हैं। प्रत्येक स्कूल को डिजिटल बोर्ड और टैबलेट उपलब्ध कराए गए।",
                "<p>जिले के सरकारी स्कूलों में पढ़ाई को डिजिटल बनाने की दिशा में बड़ा कदम उठाया गया है। शिक्षा विभाग ने 42 स्कूलों में स्मार्ट क्लास कक्ष शुरू किए हैं।</p>"
                        + "<p>प्रत्येक स्कूल को एक इंटरैक्टिव डिजिटल बोर्ड, एक प्रोजेक्टर और शिक्षकों के लिए टैबलेट दिए गए हैं। कक्षा 6 से 10 तक के विद्यार्थियों को विज्ञान, गणित और अंग्रेज़ी विषयों की ऑडियो-विज़ुअल सामग्री उपलब्ध कराई जा रही है।</p>"
                        + "<h2>शिक्षकों का प्रशिक्षण</h2>"
                        + "<p>स्मार्ट क्लास संचालन के लिए 120 शिक्षकों को तीन दिवसीय प्रशिक्षण दिया गया है। विभाग का लक्ष्य अगले सत्र तक जिले के सभी हाई स्कूलों को स्मार्ट क्लास से जोड़ना है।</p>",
                "/images/news/school-event.jpg", true, false, 3150, 1, List.of("शिक्षा", "स्कूल", "हरदा"), false);
        seedArticle(categories, author, "सोयाबीन खरीदी 28 दिसंबर से, किसानों को समर्थन मूल्य का भुगतान समय पर",
                "agriculture", "जिले की मंडियों में सोयाबीन की सरकारी खरीदी 28 दिसंबर से शुरू होगी। किसानों से प्रति क्विंटल 4,892 रुपये समर्थन मूल्य दिया जाएगा।",
                "<p>किसानों के लिए राहत भरी खबर है। जिले की मंडियों में सोयाबीन की सरकारी खरीदी 28 दिसंबर से शुरू होगी। कृषि विभाग ने सभी आवश्यक तैयारियाँ पूरी कर ली हैं।</p>"
                        + "<p>किसानों को प्रति क्विंटल 4,892 रुपये समर्थन मूल्य दिया जाएगा। पंजीकृत किसान ई-उपार्जन पोर्टल पर अपनी फसल की जानकारी दर्ज कर सकते हैं।</p>"
                        + "<h2>सावधानी जरूरी</h2>"
                        + "<p>अधिकारियों ने बताया कि खरीदी के समय किसान अपना आधार कार्ड, बैंक पासबुक और पंजीयन पर्ची साथ लेकर आएँ। फसल में अधिक नमी होने पर खरीदी अस्वीकार की जा सकती है, इसलिए फसल सुखाकर लाएँ।</p>",
                "/images/news/farm.jpg", false, false, 2740, 2, List.of("किसान", "कृषि", "मंडी", "सोयाबीन"), false);
        seedArticle(categories, author, "जिला अस्पताल में शुरू हुआ डायलिसिस सेंटर, अब जिले में ही होगा इलाज",
                "health", "जिला अस्पताल में चार बेड का डायलिसिस सेंटर शुरू हो गया है। किडनी रोगियों को अब इलाज के लिए बाहर नहीं जाना पड़ेगा।",
                "<p>जिले के किडनी रोगियों के लिए बड़ी राहत की खबर है। जिला अस्पताल में चार बेड का डायलिसिस सेंटर शुरू हो गया है।</p>"
                        + "<p>सेंटर में दो डायलिसिस मशीनें लगाई गई हैं और प्रशिक्षित स्टाफ की तैनाती की गई है। प्रतिदिन आठ मरीज़ों का डायलिसिस संभव होगा।</p>"
                        + "<h2>सरकारी योजना का लाभ</h2>"
                        + "<p>पात्र मरीज़ों को आयुष्मान भारत योजना के अंतर्गत नि:शुल्क डायलिसिस की सुविधा उपलब्ध रहेगी। अस्पताल प्रबंधन ने स्पष्ट किया है कि किसी भी मरीज़ से अतिरिक्त शुल्क नहीं लिया जाएगा।</p>"
                        + "<p>यह जानकारी केवल समाचार हेतु है। किसी भी स्वास्थ्य समस्या में योग्य चिकित्सक से परामर्श लें।</p>",
                "/images/news/doctor-clinic.jpg", false, false, 1980, 3, List.of("स्वास्थ्य", "अस्पताल", "हरदा"), false);
        seedArticle(categories, author, "क्रिकेट टूर्नामेंट में हरदा XI ने जीता खिताब, फाइनल में 8 विकेट से जीत",
                "sports", "जिला स्तरीय क्रिकेट टूर्नामेंट के फाइनल में हरदा XI ने टिमरनी XI को 8 विकेट से हराया। मैन ऑफ द मैच रहे आकाश ने 4 विकेट लिए।",
                "<p>जिला स्तरीय क्रिकेट टूर्नामेंट का रोमांचक फाइनल हरदा XI के नाम रहा। टिमरनी XI ने पहले बल्लेबाजी करते हुए निर्धारित 20 ओवर में 148 रन बनाए।</p>"
                        + "<p>जवाब में हरदा XI ने 17वें ओवर में ही लक्ष्य हासिल कर लिया। तेज़ गेंदबाज़ आकाश ने 4 विकेट लेकर मैच का रुख बदल दिया और उन्हें मैन ऑफ द मैच चुना गया।</p>"
                        + "<h2>खिलाड़ियों का उत्साह</h2>"
                        + "<p>टूर्नामेंट में जिले की 16 टीमों ने हिस्सा लिया। आयोजकों ने बताया कि विजेता टीम को 21 हजार रुपये और उपविजेता को 11 हजार रुपये का पुरस्कार दिया गया।</p>",
                "/images/news/cricket.jpg", false, false, 2210, 4, List.of("खेल", "क्रिकेट", "हरदा"), false);
        seedArticle(categories, author, "हरदा-नर्मदापुरम हाईवे पर 72 किमी टू-लेन सड़क को मंजूरी, 972 करोड़ की लागत",
                "government", "नर्मदापुरम से टिमरनी तक 72 किलोमीटर लंबा टू-लेन मार्ग बनेगा। परियोजना से जिले के चार कस्बों को सीधा लाभ मिलेगा।",
                "<p>जिले की सड़क अवसंरचना के लिए महत्वपूर्ण परियोजना को प्रशासनिक मंजूरी मिल गई है। नर्मदापुरम से टिमरनी तक 72 किलोमीटर लंबा टू-लेन मार्ग बनाया जाएगा।</p>"
                        + "<p>परियोजना की अनुमानित लागत 972 करोड़ रुपये है। निर्माण कार्य अगले वित्तीय वर्ष की पहली तिमाही में शुरू होने की संभावना है।</p>"
                        + "<h2>किन क्षेत्रों को लाभ</h2>"
                        + "<p>मार्ग बनने से टिमरनी, खिरकिया, सिराली और हंडिया क्षेत्र के निवासियों को आवागमन में सुविधा होगी। साथ ही कृषि उपज के परिवहन का समय भी घटेगा।</p>",
                "/images/news/civic-meeting.jpg", true, false, 3560, 5, List.of("सड़क", "विकास", "प्रशासन"), false);
        seedArticle(categories, author, "टिमरनी में सामूहिक विवाह समारोह, 51 जोड़ों ने लिए सात फेरे",
                "local", "टिमरनी के सामुदायिक भवन में आयोजित सामूहिक विवाह समारोह में 51 जोड़ों का विवाह संपन्न हुआ। आयोजकों ने नि:शुल्क व्यवस्था की।",
                "<p>टिमरनी के सामुदायिक भवन में आयोजित सामूहिक विवाह समारोह में 51 जोड़ों ने सात फेरे लिए। आयोजन में स्थानीय समाजसेवी संस्थाओं का सहयोग रहा।</p>"
                        + "<p>प्रत्येक जोड़े को कपड़े, बर्तन और घरेलू सामान का सेट भेंट किया गया। आयोजकों ने बताया कि दहेज-मुक्त विवाह को प्रोत्साहित करने के लिए यह पहल की गई।</p>"
                        + "<h2>सामुदायिक सहभागिता</h2>"
                        + "<p>समारोह में स्थानीय कलाकारों ने सांस्कृतिक प्रस्तुतियाँ दीं। आयोजकों ने आगामी वर्ष और अधिक जोड़ों के लिए आवेदन आमंत्रित करने की बात कही।</p>",
                "/images/news/school-event.jpg", false, false, 1450, 6, List.of("सामुदायिक", "विवाह", "टिमरनी"), false);
        seedArticle(categories, author, "यातायात पुलिस का विशेष अभियान, नाबालिग वाहन चालकों पर कार्रवाई",
                "crime", "जिले में यातायात पुलिस ने विशेष अभियान चलाकर 38 नाबालिग वाहन चालकों के खिलाफ कार्रवाई की और 120 वाहनों के चालान काटे।",
                "<p>सड़क सुरक्षा को लेकर जिला यातायात पुलिस ने विशेष अभियान चलाया। अभियान के दौरान 38 नाबालिग वाहन चालकों के खिलाफ कार्रवाई की गई।</p>"
                        + "<p>पुलिस अधिकारियों ने बताया कि 120 वाहनों के चालान काटे गए, जिनमें बिना हेलमेट, तेज़ गति और गलत दिशा में वाहन चलाने वाले शामिल हैं।</p>"
                        + "<h2>अभिभावकों को चेतावनी</h2>"
                        + "<p>पुलिस ने अभिभावकों से अपील की है कि वे 18 वर्ष से कम आयु के बच्चों को वाहन न दें। दोबारा उल्लंघन पर वाहन जब्ती की कार्रवाई की जाएगी।</p>",
                "/images/news/town-hero.jpg", false, false, 1870, 7, List.of("पुलिस", "यातायात", "सुरक्षा"), false);
        seedArticle(categories, author, "गणेश उत्सव की तैयारियाँ शुरू, शहर में निकलेगी भव्य शोभायात्रा",
                "local", "हरदा में गणेश उत्सव की तैयारियाँ जोरों पर हैं। मुख्य बाजार से निकलने वाली शोभायात्रा के लिए प्रशासन ने मार्ग घोषित किया।",
                "<p>हरदा शहर में गणेश उत्सव की तैयारियाँ जोरों पर हैं। पंडालों का निर्माण शुरू हो गया है और शहर के प्रमुख चौराहों पर रोशनी की गई है।</p>"
                        + "<p>उत्सव समिति ने बताया कि मुख्य शोभायात्रा 19 सितंबर को शाम 6 बजे मुख्य बाजार से निकलेगी और नदी घाट पर विसर्जन होगा।</p>"
                        + "<h2>यातायात परिवर्तन</h2>"
                        + "<p>शोभायात्रा के दौरान कुछ मार्गों पर वाहनों का प्रवेश प्रतिबंधित रहेगा। प्रशासन ने वैकल्पिक पार्किंग व्यवस्था की है।</p>",
                "/images/news/town-hero.jpg", false, false, 2650, 8, List.of("त्योहार", "हरदा", "गणेश उत्सव"), true);
        seedArticle(categories, author, "मौसम विभाग का अलर्ट: अगले 48 घंटों में शीतलहर और कोहरा",
                "weather", "मौसम विभाग ने अगले 48 घंटों में शीतलहर और घने कोहरे का अलर्ट जारी किया है। तापमान 8 डिग्री तक गिरने की संभावना है।",
                "<p>मौसम विभाग ने हरदा जिले के लिए अगले 48 घंटों का विशेष अलर्ट जारी किया है। रात का तापमान 8 डिग्री सेल्सियस तक गिर सकता है।</p>"
                        + "<p>सुबह के समय घना कोहरा रहने के कारण विजिबिलिटी कम हो सकती है। वाहन चालकों को धीमी गति से चलने और फॉग लाइट का उपयोग करने की सलाह दी गई है।</p>"
                        + "<h2>सावधानियाँ</h2>"
                        + "<p>बुजुर्गों और बच्चों को सुबह-शाम बाहर निकलने से बचने, गर्म कपड़े पहनने और नियमित पानी पीने की सलाह दी गई है।</p>",
                "/images/news/farm.jpg", false, false, 1620, 9, List.of("मौसम", "अलर्ट", "हरदा"), false);
        seedArticle(categories, author, "पानी की सप्लाई 12 दिसंबर को रहेगी बंद — नगर पालिका सूचना",
                "announcements", "नगर पालिका द्वारा पाइपलाइन मरम्मत कार्य के कारण 12 दिसंबर को सुबह 6 से शाम 6 बजे तक शहर में पानी की सप्लाई बंद रहेगी।",
                "<p>नगर पालिका हरदा ने सूचित किया है कि मुख्य पाइपलाइन की मरम्मत के कारण 12 दिसंबर को सुबह 6 बजे से शाम 6 बजे तक शहर के सभी वार्डों में पानी की सप्लाई बंद रहेगी।</p>"
                        + "<p>नागरिकों से अनुरोध है कि वे आवश्यक जल भंडारण पहले से कर लें। असुविधा के लिए नगर पालिका क्षमा चाहती है।</p>",
                "/images/news/civic-meeting.jpg", false, false, 980, 10, List.of("नगरपालिका", "सूचना", "पानी"), false);
        seedArticle(categories, author, "हरदा की छात्रा ने राज्य स्तरीय विज्ञान प्रदर्शनी में पाया प्रथम स्थान",
                "education", "शासकीय उच्चतर माध्यमिक विद्यालय की कक्षा 11 की छात्रा ने सौर ऊर्जा आधारित सिंचाई मॉडल के लिए राज्य स्तर पर प्रथम स्थान प्राप्त किया।",
                "<p>जिले के लिए गर्व की बात है। शासकीय उच्चतर माध्यमिक विद्यालय की कक्षा 11 की छात्रा ने राज्य स्तरीय विज्ञान प्रदर्शनी में प्रथम स्थान प्राप्त किया।</p>"
                        + "<p>छात्रा ने सौर ऊर्जा से चलने वाले सिंचाई मॉडल का प्रदर्शन किया, जिसे कम लागत और किसान-हितैषी बताया गया।</p>"
                        + "<h2>मार्गदर्शन</h2>"
                        + "<p>विद्यालय के विज्ञान शिक्षक ने बताया कि मॉडल को तीन महीनों में तैयार किया गया। अब इसे राष्ट्रीय स्तर की प्रदर्शनी के लिए भेजा जाएगा।</p>",
                "/images/news/school-event.jpg", false, false, 1320, 11, List.of("शिक्षा", "विज्ञान", "छात्रा"), false);
    }

    private void seedArticle(List<Category> categories, User author, String title, String categorySlug,
                             String excerpt, String content, String image, boolean featured, boolean breaking,
                             long views, int daysAgo, List<String> tags, boolean video) {
        if (articleRepository.existsBySlug(Slugs.slugify(title))) {
            return;
        }
        Article article = new Article();
        article.setTitle(title);
        article.setSlug(Slugs.slugify(title));
        article.setExcerpt(excerpt);
        article.setContent(content);
        article.setImageUrl(image);
        article.setImageAlt(title);
        article.setCategory(category(categories, categorySlug));
        article.setAuthor(author);
        article.setFeatured(featured);
        article.setBreaking(breaking);
        article.setStatus(ArticleStatus.PUBLISHED);
        article.setPublishedAt(LocalDateTime.now().minusDays(daysAgo).minusHours(3));
        article.setViews(views);
        article.setReadingTime(Math.max(1, Math.round(content.replaceAll("<[^>]+>", " ").trim().split("\\s+").length / 200f)));
        article.setSeoTitle(title);
        article.setSeoDescription(excerpt.length() > 200 ? excerpt.substring(0, 200) : excerpt);
        article.setVideoUrl(video ? "https://www.youtube.com/embed/dQw4w9WgXcQ" : null);
        Set<Tag> articleTags = new LinkedHashSet<>();
        for (String name : tags) {
            articleTags.add(tag(name));
        }
        article.setTags(articleTags);
        articleRepository.save(article);
    }

    private void seedDoctors() {
        if (doctorRepository.count() > 0) {
            return;
        }
        String[][] specs = {
                {"फिजिशियन", "physician"},
                {"स्त्री रोग विशेषज्ञ", "gynaecologist"},
                {"बाल रोग विशेषज्ञ", "paediatrician"},
                {"हड्डी रोग विशेषज्ञ", "orthopaedic"},
                {"नेत्र रोग विशेषज्ञ", "ophthalmologist"}
        };
        List<Specialisation> specialisations = new ArrayList<>();
        for (String[] spec : specs) {
            Specialisation specialisation = specialisationRepository.findBySlug(spec[1])
                    .orElseGet(() -> specialisationRepository.save(new Specialisation(spec[0], spec[1])));
            specialisations.add(specialisation);
        }

        seedDoctor("डॉ. राजेश अग्रवाल", "MBBS, MD (मेडिसिन)", specialisations.get(0), 18,
                "जिला अस्पताल परिसर, हरदा", "जिला अस्पताल क्षेत्र", 500,
                "सामान्य चिकित्सा, मधुमेह और रक्तचाप प्रबंधन में विशेष अनुभव।", true);
        seedDoctor("डॉ. सुनीता मालवीय", "MBBS, MS (स्त्री रोग)", specialisations.get(1), 14,
                "मालवीय क्लिनिक, सिविल लाइन", "सिविल लाइन", 400,
                "स्त्री रोग एवं प्रसूति विशेषज्ञ। महिला स्वास्थ्य जागरूकता कार्यक्रमों से जुड़ी हुई हैं।", true);
        seedDoctor("डॉ. अनिल जैन", "MBBS, DCH", specialisations.get(2), 11,
                "शिशु क्लिनिक, बड़ा बाजार", "बड़ा बाजार", 350,
                "नवजात एवं शिशु स्वास्थ्य, टीकाकरण सलाहकार।", true);
        seedDoctor("डॉ. प्रकाश चौहान", "MBBS, MS (ऑर्थो)", specialisations.get(3), 16,
                "चौहान अस्पताल, टिमरनी रोड", "टिमरनी रोड", 450,
                "हड्डी रोग, चोट एवं जोड़ों के दर्द का इलाज।", true);
    }

    private void seedDoctor(String name, String qualification, Specialisation specialisation, int experience,
                            String clinicName, String area, int fee, String about, boolean verified) {
        Clinic clinic = new Clinic();
        clinic.setName(clinicName);
        clinic.setAddress(clinicName + ", हरदा, मध्य प्रदेश");
        clinic.setArea(area);
        clinic.setPhone("+91 75700 1" + (1000 + (int) (Math.random() * 8000)));
        clinic.setMapUrl("https://www.openstreetmap.org/search?query=Harda%20Madhya%20Pradesh");

        Doctor doctor = new Doctor();
        doctor.setName(name);
        doctor.setSlug(Slugs.slugify(name));
        doctor.setQualification(qualification);
        doctor.setSpecialisation(specialisation);
        doctor.setExperienceYears(experience);
        doctor.setClinic(clinicRepository.save(clinic));
        doctor.setImageUrl("/images/news/doctor-clinic.jpg");
        doctor.setAbout(about);
        doctor.setLanguages("हिंदी, English");
        doctor.setConsultationFee(fee);
        doctor.setContactPhone(clinic.getPhone());
        doctor.setContactEmail("clinic@example.com");
        doctor.setVerified(verified);
        doctor.setPublished(true);
        doctor.setTimings(List.of(
                new DoctorTiming("सोम–शुक्र", "10:00", "14:00"),
                new DoctorTiming("शनिवार", "17:00", "20:00")));
        doctor.setAvailability(List.of(
                LocalDateTime.now().plusDays(1).toLocalDate().toString(),
                LocalDateTime.now().plusDays(3).toLocalDate().toString(),
                LocalDateTime.now().plusDays(5).toLocalDate().toString()));
        doctorRepository.save(doctor);
    }

    private void seedEvents() {
        if (eventRepository.count() > 0) {
            return;
        }
        seedEvent("हरदा महोत्सव 2026 — सांस्कृतिक संध्या", EventType.CULTURAL,
                "तीन दिवसीय हरदा महोत्सव में स्थानीय कलाकारों की प्रस्तुतियाँ, हस्तशिल्प मेला और खाद्य स्टॉल।",
                "शहर का सबसे बड़ा सांस्कृतिक आयोजन — हरदा महोत्सव इस वर्ष भी धूमधाम से मनाया जाएगा। तीन दिनों तक स्थानीय कलाकार, लोक नृत्य और हस्तशिल्प मेला आकर्षण का केंद्र रहेगा।",
                "/images/news/school-event.jpg", "हरदा, मध्य प्रदेश", "शासकीय उत्कृष्ट विद्यालय मैदान",
                LocalDateTime.now().plusDays(6).withHour(18).withMinute(0), true);
        seedEvent("अंतर-विद्यालय क्रिकेट प्रतियोगिता — फाइनल मुकाबला", EventType.SPORTS,
                "जिले के 16 स्कूलों की टीमों के बीच खेली जा रही क्रिकेट प्रतियोगिता का फाइनल मुकाबला।",
                "जिला खेल परिसर में आयोजित अंतर-विद्यालय क्रिकेट प्रतियोगिता का फाइनल रोमांचक होगा। प्रवेश नि:शुल्क है।",
                "/images/news/cricket.jpg", "हरदा, मध्य प्रदेश", "जिला खेल परिसर",
                LocalDateTime.now().plusDays(9).withHour(9).withMinute(30), false);
        seedEvent("जन सुनवाई एवं शिकायत निवारण शिविर", EventType.MEETING,
                "अनुविभागीय अधिकारी की अध्यक्षता में जन सुनवाई — जल, सड़क और राशन संबंधी शिकायतें दर्ज होंगी।",
                "प्रशासन द्वारा आयोजित जन सुनवाई में नागरिक अपनी समस्याएँ सीधे अधिकारियों के समक्ष रख सकते हैं।",
                "/images/news/civic-meeting.jpg", "हरदा, मध्य प्रदेश", "कलेक्ट्रेट सभाकक्ष",
                LocalDateTime.now().plusDays(3).withHour(11).withMinute(0), true);
        seedEvent("टिमरनी सामूहिक विवाह समारोह", EventType.COMMUNITY,
                "सामाजिक संस्थाओं के सहयोग से आयोजित सामूहिक विवाह समारोह — पंजीयन जारी।",
                "समारोह में 51 जोड़ों का विवाह संपन्न हुआ। अगले चरण के पंजीयन भी शुरू हो गए हैं।",
                "/images/news/school-event.jpg", "टिमरनी, हरदा", "सामुदायिक भवन, टिमरनी",
                LocalDateTime.now().minusDays(4).withHour(10).withMinute(0), false);
    }

    private void seedEvent(String title, EventType type, String description, String content,
                           String image, String location, String venue, LocalDateTime startAt, boolean featured) {
        Event event = new Event();
        event.setTitle(title);
        event.setSlug(Slugs.slugify(title));
        event.setDescription(description);
        event.setContent("<p>" + content + "</p>");
        event.setImageUrl(image);
        event.setLocation(location);
        event.setVenue(venue);
        event.setStartAt(startAt);
        event.setEndAt(startAt.plusHours(4));
        event.setType(type);
        event.setFeatured(featured);
        event.setPublished(true);
        eventRepository.save(event);
    }

    private void seedAds() {
        if (advertisementRepository.count() > 0) {
            return;
        }
        Advertisement first = new Advertisement();
        first.setTitle("शहर का विश्वसनीय फर्नीचर स्टोर — श्री बालाजी फर्नीचर");
        first.setImageUrl("/images/news/town-hero.jpg");
        first.setTargetUrl("https://example.com/advertise");
        first.setPosition(AdPosition.SIDEBAR);
        first.setSponsor("श्री बालाजी फर्नीचर");
        first.setActive(true);
        advertisementRepository.save(first);

        Advertisement second = new Advertisement();
        second.setTitle("जिले के सभी कोचिंग संस्थानों के लिए डिजिटल प्रचार");
        second.setImageUrl("/images/news/school-event.jpg");
        second.setTargetUrl("https://example.com/advertise");
        second.setPosition(AdPosition.HOME_TOP);
        second.setSponsor("हरदा लाइव विज्ञापन");
        second.setActive(true);
        advertisementRepository.save(second);
    }

    private void seedTraffic() {
        if (pageViewRepository.count() > 0) {
            return;
        }
        List<PageView> views = new ArrayList<>();
        for (int daysAgo = 13; daysAgo >= 0; daysAgo--) {
            int base = 90 + (int) (Math.random() * 160);
            LocalDateTime day = LocalDateTime.now().minusDays(daysAgo);
            for (int i = 0; i < base / 10; i++) {
                PageView view = new PageView("/news/harda-news", null, "demo", "seed");
                view.setCreatedAt(day.withHour(9 + (i % 10)).withMinute((i * 7) % 60));
                views.add(view);
            }
        }
        pageViewRepository.saveAll(views);
    }

    private void seedNewsletter() {
        if (newsletterSubscriberRepository.count() > 0) {
            return;
        }
        com.hardalive.domain.NewsletterSubscriber subscriber = new com.hardalive.domain.NewsletterSubscriber();
        subscriber.setEmail("reader@example.com");
        newsletterSubscriberRepository.save(subscriber);
    }
}
