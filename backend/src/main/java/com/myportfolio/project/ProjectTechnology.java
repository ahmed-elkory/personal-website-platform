package com.myportfolio.project;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import com.myportfolio.shared.BaseEntity;

@Entity
@Table(
        name = "project_technologies",
        uniqueConstraints = {
                @UniqueConstraint(
                        columnNames = {"project_id", "technology"}
                )
        }
)
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ProjectTechnology extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Setter
    @Column(nullable = false, length = 100)
    private String technology;

    @Setter
    @Column(name = "display_order", nullable = false)
    private Integer displayOrder = 0;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    public ProjectTechnology(String technology, Integer displayOrder) {
        this.technology = technology;
        this.displayOrder = displayOrder;
    }

    void setProject(Project project) {
        this.project = project;
    }
}