package ru.kid.model;

public enum TaskStatus {
    NEW("Новое"),
    DISCUSSION("В обсуждении"),
    IN_PROGRESS("В процессе"),
    CLOSED("Закрыто");

    private final String description;

    TaskStatus(String description) {
        this.description = description;
    }

    public String getDescription() {
        return description;
    }
}

