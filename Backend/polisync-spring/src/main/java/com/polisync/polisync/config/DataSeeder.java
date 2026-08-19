package com.polisync.polisync.config;

import com.polisync.polisync.entity.*;
import com.polisync.polisync.repository.DepartmentRepository;
import com.polisync.polisync.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Slf4j
@Component
@Profile("dev")
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        seedDepartments();
        seedUsers();
    }

    private void seedDepartments() {
        record DeptDef(DepartmentCode code, String name, String description,
                       String email, String phone) {}

        List<DeptDef> depts = List.of(
            new DeptDef(DepartmentCode.POLICE, "City Police",
                "Law enforcement and crime response", "police@polisync.ai", "+91 422 220 0100"),
            new DeptDef(DepartmentCode.TRAFFIC, "Traffic Department",
                "Traffic management and road safety", "traffic@polisync.ai", "+91 422 220 0200"),
            new DeptDef(DepartmentCode.MUNICIPAL, "Municipal Corporation",
                "Civic infrastructure and waste management", "municipal@polisync.ai", "+91 422 220 0300"),
            new DeptDef(DepartmentCode.HEALTHCARE, "Health Services",
                "Hospital administration and healthcare", "health@polisync.ai", "+91 422 220 0400"),
            new DeptDef(DepartmentCode.AMBULANCE, "Emergency Medical Services",
                "Ambulance dispatch and emergency medical response", "ems@polisync.ai", "+91 422 220 0500"),
            new DeptDef(DepartmentCode.ENVIRONMENT, "Environment Department",
                "Environmental monitoring and AQI management", "environment@polisync.ai", "+91 422 220 0600"),
            new DeptDef(DepartmentCode.DISASTER_MANAGEMENT, "Disaster Management Authority",
                "Disaster response and emergency coordination", "disaster@polisync.ai", "+91 422 220 0700"),
            new DeptDef(DepartmentCode.CITY_ADMINISTRATION, "City Administration",
                "City commissioner office and governance", "admin@polisync.ai", "+91 422 220 0800"),
            new DeptDef(DepartmentCode.PUBLIC, "Public",
                "General public / citizens", null, null)
        );

        for (DeptDef d : depts) {
            if (!departmentRepository.existsByCode(d.code())) {
                departmentRepository.save(Department.builder()
                        .code(d.code())
                        .name(d.name())
                        .description(d.description())
                        .contactEmail(d.email())
                        .contactPhone(d.phone())
                        .active(true)
                        .build());
                log.info("Seeded department: {}", d.name());
            }
        }
    }

    private void seedUsers() {
        // Map of email -> [firstName, lastName, role, departmentCode]
        Map<String, Object[]> users = Map.of(
            "citizen@polisync.ai",
                new Object[]{"Meera", "Ramesh", UserRole.CITIZEN, DepartmentCode.PUBLIC},
            "police@polisync.ai",
                new Object[]{"Arun", "Kumar", UserRole.POLICE_OFFICER, DepartmentCode.POLICE},
            "traffic@polisync.ai",
                new Object[]{"Divya", "Selvan", UserRole.TRAFFIC_OFFICER, DepartmentCode.TRAFFIC},
            "municipal@polisync.ai",
                new Object[]{"Karthik", "Rajan", UserRole.MUNICIPAL_OFFICER, DepartmentCode.MUNICIPAL},
            "hospital@polisync.ai",
                new Object[]{"Lakshmi", "Iyer", UserRole.HOSPITAL_ADMIN, DepartmentCode.HEALTHCARE},
            "ambulance@polisync.ai",
                new Object[]{"Suresh", "Babu", UserRole.AMBULANCE_DRIVER, DepartmentCode.AMBULANCE},
            "environment@polisync.ai",
                new Object[]{"Anitha", "Prabhu", UserRole.ENVIRONMENTAL_OFFICER, DepartmentCode.ENVIRONMENT},
            "disaster@polisync.ai",
                new Object[]{"Vignesh", "Moorthy", UserRole.DISASTER_MANAGEMENT_OFFICER, DepartmentCode.DISASTER_MANAGEMENT},
            "commissioner@polisync.ai",
                new Object[]{"R.", "Padmanabhan", UserRole.CITY_COMMISSIONER, DepartmentCode.CITY_ADMINISTRATION},
            "admin@polisync.ai",
                new Object[]{"Nithya", "Sundaram", UserRole.SYSTEM_ADMIN, DepartmentCode.CITY_ADMINISTRATION}
        );

        String defaultPassword = passwordEncoder.encode("Dev@12345");

        users.forEach((email, data) -> {
            if (!userRepository.existsByEmail(email)) {
                Department dept = departmentRepository
                        .findByCode((DepartmentCode) data[3])
                        .orElse(null);

                userRepository.save(User.builder()
                        .firstName((String) data[0])
                        .lastName((String) data[1])
                        .email(email)
                        .passwordHash(defaultPassword)
                        .role((UserRole) data[2])
                        .department(dept)
                        .active(true)
                        .build());
                log.info("Seeded dev user: {} [{}]", email, data[2]);
            }
        });
    }
}
