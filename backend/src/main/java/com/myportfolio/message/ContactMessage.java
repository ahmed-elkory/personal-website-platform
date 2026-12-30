package com.myportfolio.message;

import com.myportfolio.shared.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "contact_messages")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ContactMessage extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, length = 254)
    private String email;

    @Column(nullable = false, length = 150)
    private String subject;

    @JdbcTypeCode(SqlTypes.LONGVARCHAR)
    @Column(nullable = false, columnDefinition = "TEXT")
    private String message;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ContactMessageStatus status = ContactMessageStatus.UNREAD;

    public ContactMessage(
            String name,
            String email,
            String subject,
            String message
    ) {
        this.name = name;
        this.email = email;
        this.subject = subject;
        this.message = message;
        this.status = ContactMessageStatus.UNREAD;
    }

    public void updateStatus(ContactMessageStatus status) {
        this.status = status;
    }
}