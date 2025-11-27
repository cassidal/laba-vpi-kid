package ru.kid.model;

public enum TaskPriority {
    EMERGENCY("Экстренное"),
    HIGH("Высокий"),
    MEDIUM("Средний"),
    LOW("Низкий");

    private final String description;

    TaskPriority(String description) {
        this.description = description;
    }

    public String getDescription() {
        return description;
    }
}

