package com.myportfolio.project;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.util.ArrayList;
import java.util.List;
import com.myportfolio.shared.BaseEntity;

@Entity
@Table(
        name = "projects",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_projects_slug",
                        columnNames = "slug"
                )
        },
        indexes = {
                @Index(
                        name = "idx_projects_published_display_order",
                        columnList = "published, display_order"
                )
        }
)
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Project extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(name = "title_ar", length = 200)
    private String titleAr;

    @Column(nullable = false, length = 200)
    private String slug;

    @Column(length = 120)
    private String category;

    @Column(name = "category_ar", length = 120)
    private String categoryAr;

    @JdbcTypeCode(SqlTypes.LONGVARCHAR)
    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @JdbcTypeCode(SqlTypes.LONGVARCHAR)
    @Column(name = "description_ar", columnDefinition = "TEXT")
    private String descriptionAr;

    @JdbcTypeCode(SqlTypes.LONGVARCHAR)
    @Column(name = "problem_solved", columnDefinition = "TEXT")
    private String problemSolved;

    @JdbcTypeCode(SqlTypes.LONGVARCHAR)
    @Column(name = "problem_solved_ar", columnDefinition = "TEXT")
    private String problemSolvedAr;

    @JdbcTypeCode(SqlTypes.LONGVARCHAR)
    @Column(name = "architecture_strategy", columnDefinition = "TEXT")
    private String architectureStrategy;

    @JdbcTypeCode(SqlTypes.LONGVARCHAR)
    @Column(name = "architecture_strategy_ar", columnDefinition = "TEXT")
    private String architectureStrategyAr;

    @Column(name = "repository_url", length = 2048)
    private String repositoryUrl;

    @Column(name = "demo_url", length = 2048)
    private String demoUrl;

    @Column(name = "image_url", length = 2048)
    private String imageUrl;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ProjectStatus status;

    @Column(nullable = false)
    private boolean featured = false;

    @Column(nullable = false)
    private boolean published = false;

    @Column(name = "display_order", nullable = false)
    private Integer displayOrder = 0;

    @OneToMany(
            mappedBy = "project",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    private List<ProjectTechnology> technologies = new ArrayList<>();

    public void addTechnology(ProjectTechnology technology) {
        if (technology == null) {
            throw new IllegalArgumentException(
                    "Technology cannot be null"
            );
        }

        if (!technologies.contains(technology)) {
            technologies.add(technology);
            technology.setProject(this);
        }
    }

    public void removeTechnology(ProjectTechnology technology) {
        if (technologies.remove(technology)) {
            technology.setProject(null);
        }
    }


    public void changeDisplayOrder(int displayOrder) {
        if (displayOrder < 0) {
            throw new IllegalArgumentException(
                    "Display order cannot be negative"
            );
        }

        this.displayOrder = displayOrder;
    }


    public Project(
            String title,
            String titleAr,
            String slug,
            String category,
            String categoryAr,
            String description,
            String descriptionAr,
            String problemSolved,
            String problemSolvedAr,
            String architectureStrategy,
            String architectureStrategyAr,
            String repositoryUrl,
            String demoUrl,
            String imageUrl,
            ProjectStatus status,
            boolean featured,
            boolean published,
            Integer displayOrder
    ) {
        updateDetails(
                title,
                titleAr,
                slug,
                category,
                categoryAr,
                description,
                descriptionAr,
                problemSolved,
                problemSolvedAr,
                architectureStrategy,
                architectureStrategyAr,
                repositoryUrl,
                demoUrl,
                imageUrl,
                status,
                featured,
                published,
                displayOrder
        );
    }

    public void updateDetails(
            String title,
            String titleAr,
            String slug,
            String category,
            String categoryAr,
            String description,
            String descriptionAr,
            String problemSolved,
            String problemSolvedAr,
            String architectureStrategy,
            String architectureStrategyAr,
            String repositoryUrl,
            String demoUrl,
            String imageUrl,
            ProjectStatus status,
            boolean featured,
            boolean published,
            Integer displayOrder
    ) {
        this.title = title;
        this.titleAr = titleAr;
        this.slug = slug;
        this.category = category;
        this.categoryAr = categoryAr;
        this.description = description;
        this.descriptionAr = descriptionAr;
        this.problemSolved = problemSolved;
        this.problemSolvedAr = problemSolvedAr;
        this.architectureStrategy = architectureStrategy;
        this.architectureStrategyAr = architectureStrategyAr;
        this.repositoryUrl = repositoryUrl;
        this.demoUrl = demoUrl;
        this.imageUrl = imageUrl;
        this.status = status;
        this.featured = featured;
        this.published = published;
        this.displayOrder = displayOrder;
    }
}