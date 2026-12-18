package com.findora.config;

import com.findora.model.*;
import com.findora.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final CategoryRepository categoryRepo;
    private final UserRepository userRepo;
    private final ItemRepository itemRepo;
    private final ClaimRepository claimRepo;
    private final NotificationRepository notifRepo;

    public DataInitializer(
            CategoryRepository categoryRepo,
            UserRepository userRepo,
            ItemRepository itemRepo,
            ClaimRepository claimRepo,
            NotificationRepository notifRepo) {
        this.categoryRepo = categoryRepo;
        this.userRepo = userRepo;
        this.itemRepo = itemRepo;
        this.claimRepo = claimRepo;
        this.notifRepo = notifRepo;
    }

    @Override
    public void run(String... args) {
        if (categoryRepo.count() == 0) {
            categoryRepo.saveAll(List.of(
                    new Category("id-card", "ID Card", "badge"),
                    new Category("keys", "Keys", "key"),
                    new Category("bag", "Bag", "briefcase"),
                    new Category("phone", "Phone", "smartphone"),
                    new Category("wallet", "Wallet", "wallet"),
                    new Category("electronics", "Electronics", "laptop"),
                    new Category("documents", "Documents", "file"),
                    new Category("accessories", "Accessories", "watch")
            ));
        }

        if (userRepo.count() == 0) {
            userRepo.saveAll(List.of(
                    makeUser("usr-1", "Dhanushya", "dhanushya@campus.edu", "+91 98765 43210", "user", "Metro Engineering College", LocalDate.of(2026, 11, 12)),
                    makeUser("mod-1", "Ariprakash", "ariprakash.mod@findora.org", "+91 99001 55667", "moderator", "Campus Security & Helpdesk", LocalDate.of(2026, 10, 5)),
                    makeUser("adm-1", "Thavi", "thavi.admin@findora.org", "+91 98400 77889", "admin", "FINDORA Operations Admin", LocalDate.of(2026, 9, 1))
            ));
        }

        if (itemRepo.count() == 0) {
            itemRepo.saveAll(List.of(
                    makeItem("ITM-1001", "LOST", "College Student ID Card (Blue Lanyard)", "id-card", "ID Card", "College",
                            "Central Library – 2nd Floor Reading Hall", LocalDate.of(2026, 12, 17),
                            "Lost my laminated college ID card in a navy blue lanyard holder with a metallic clip after evening study hours.",
                            "Roll No ends with 4092; photo wears spectacles; sticker on back.",
                            "usr-1", "Dhanushya", "d***@campus.edu", "Possible Match", "", LocalDateTime.of(2026, 12, 17, 18, 20)),
                    makeItem("ITM-1002", "FOUND", "Student ID Card with Navy Lanyard Found", "id-card", "ID Card", "College",
                            "Library Courtyard / Cafeteria Entrance", LocalDate.of(2026, 12, 17),
                            "Found a student ID card inside a transparent sleeve with a navy lanyard near the cafeteria steps. Submitted to helpdesk.",
                            "Must confirm student roll number suffix and department printed on card.",
                            "mod-1", "Ariprakash", "a***@findora.org", "Possible Match", "Main Block Helpdesk Counter", LocalDateTime.of(2026, 12, 17, 19, 5)),
                    makeItem("ITM-1003", "FOUND", "Silver Keychain with 3 Keys & Bike Fob", "keys", "Keys", "Mall",
                            "Orion City Mall – Basement Parking B2", LocalDate.of(2026, 12, 16),
                            "Three brass house keys and a black two-wheeler key fob found near Pillar 14 in B2 parking.",
                            "Keychain carries an engraved tag with two initials and bike brand.",
                            "mod-1", "Ariprakash", "a***@findora.org", "Claim Pending", "Mall Customer Care Desk (Ground Floor)", LocalDateTime.of(2026, 12, 16, 15, 30)),
                    makeItem("ITM-1004", "LOST", "Matte Black Dell Laptop Backpack", "bag", "Bag", "Station",
                            "Central Metro Station – Platform 2", LocalDate.of(2026, 12, 15),
                            "15-inch matte black backpack containing notebooks, charger, and a steel water bottle left on the bench.",
                            "Inside front pocket has a red USB drive and notebook with name on first page.",
                            "usr-1", "Dhanushya", "d***@campus.edu", "Reported", "", LocalDateTime.of(2026, 12, 15, 9, 10)),
                    makeItem("ITM-1005", "FOUND", "Tan Leather Bi-fold Wallet", "wallet", "Wallet", "Office",
                            "TechPark Tower B – Cafeteria Seating", LocalDate.of(2026, 12, 14),
                            "Found a tan leather wallet on a corner table during lunch hour. Contains cards; handed over safely.",
                            "Owner must state bank card last 4 digits or exact ID inside wallet.",
                            "mod-1", "Ariprakash", "a***@findora.org", "Verified", "Tower B Reception Security", LocalDateTime.of(2026, 12, 14, 13, 45)),
                    makeItem("ITM-1006", "FOUND", "Wireless Earbuds Charging Case (White)", "electronics", "Electronics", "Public Space",
                            "Botanical Park – North Gate Jogging Track", LocalDate.of(2026, 12, 12),
                            "White wireless earbuds inside charging case with a dark green silicone protective sleeve.",
                            "Silicone case has a small scuff mark and custom engraving inside lid.",
                            "mod-1", "Ariprakash", "a***@findora.org", "Returned", "North Gate Park Office", LocalDateTime.of(2026, 12, 12, 7, 50)),
                    makeItem("ITM-1007", "LOST", "Dark Blue Smartphone with Clear Case", "phone", "Phone", "Mall",
                            "Orion City Mall – Food Court", LocalDate.of(2026, 12, 17),
                            "6.5-inch dark blue smartphone in a transparent case. Battery was around 15% when misplaced.",
                            "Lock screen wallpaper shows mountain sunset; IMEI last 4 digits 8831.",
                            "usr-1", "Dhanushya", "d***@campus.edu", "Reported", "", LocalDateTime.of(2026, 12, 17, 20, 15))
            ));
        }

        if (claimRepo.count() == 0) {
            claimRepo.saveAll(List.of(
                    makeClaim("CLM-501", "ITM-1003", "usr-1", "Dhanushya",
                            "The black bike fob is for a Yamaha FZ and the brass tag has initials D.R. engraved on the back.",
                            "dhanushya@campus.edu", "Claim Pending", "Description aligns closely; awaiting Admin sign-off.", "", LocalDateTime.of(2026, 12, 17, 10, 30)),
                    makeClaim("CLM-502", "ITM-1005", "usr-1", "Dhanushya",
                            "Contains HDFC debit card ending 3914 and a metro smart card with blue sticker.",
                            "dhanushya@campus.edu", "Verified", "Verified details with security desk.",
                            "Approved for pickup at Tower B Reception with photo ID.", LocalDateTime.of(2026, 12, 15, 11, 20))
            ));
        }

        if (notifRepo.count() == 0) {
            notifRepo.saveAll(List.of(
                    makeNotif("NTF-1", "usr-1", "Possible Match Found!",
                            "Your lost \"College Student ID Card\" has a potential match: ITM-1002 (Found at Library Courtyard).",
                            "match", LocalDateTime.of(2026, 12, 17, 19, 10)),
                    makeNotif("NTF-2", "usr-1", "Claim Verified for Pickup",
                            "Admin verified your claim CLM-502 for Tan Leather Bi-fold Wallet. Ready at Tower B Reception.",
                            "verified", LocalDateTime.of(2026, 12, 16, 9, 0)),
                    makeNotif("NTF-3", "adm-1", "New Claim Request Pending Review",
                            "Claim CLM-501 submitted for Silver Keychain (ITM-1003). Review ownership proof.",
                            "claim", LocalDateTime.of(2026, 12, 17, 10, 35))
            ));
        }
    }

    private User makeUser(String id, String name, String email, String phone, String role, String org, LocalDate joinedAt) {
        User u = new User();
        u.setId(id);
        u.setName(name);
        u.setEmail(email);
        u.setPhone(phone);
        u.setPassword("demo1234");
        u.setRole(role);
        u.setOrganization(org);
        u.setActive(true);
        u.setJoinedAt(joinedAt);
        return u;
    }

    private Item makeItem(String id, String type, String title, String catId, String catName, String venue,
                          String location, LocalDate date, String desc, String secret, String repId,
                          String repName, String masked, String status, String handover, LocalDateTime createdAt) {
        Item i = new Item();
        i.setId(id);
        i.setType(type);
        i.setTitle(title);
        i.setCategoryId(catId);
        i.setCategoryName(catName);
        i.setVenueType(venue);
        i.setLocation(location);
        i.setDateOccurred(date);
        i.setDescription(desc);
        i.setPrivateVerificationHint(secret);
        i.setReporterId(repId);
        i.setReporterName(repName);
        i.setContactMasked(masked);
        i.setStatus(status);
        i.setHandoverSpot(handover);
        i.setCreatedAt(createdAt);
        return i;
    }

    private Claim makeClaim(String id, String itemId, String claimantId, String claimantName, String proof,
                            String contact, String status, String modNote, String adminNote, LocalDateTime createdAt) {
        Claim c = new Claim();
        c.setId(id);
        c.setItemId(itemId);
        c.setClaimantId(claimantId);
        c.setClaimantName(claimantName);
        c.setProofSummary(proof);
        c.setContactInfo(contact);
        c.setStatus(status);
        c.setModeratorNote(modNote);
        c.setAdminDecisionNote(adminNote);
        c.setCreatedAt(createdAt);
        return c;
    }

    private Notification makeNotif(String id, String userId, String title, String message, String type, LocalDateTime createdAt) {
        Notification n = new Notification();
        n.setId(id);
        n.setUserId(userId);
        n.setTitle(title);
        n.setMessage(message);
        n.setType(type);
        n.setRead(false);
        n.setCreatedAt(createdAt);
        return n;
    }
}
