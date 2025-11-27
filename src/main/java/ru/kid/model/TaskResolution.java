package ru.kid.model;

public enum TaskResolution {
    COMPLETED("Выполнено"),
    COMPLETED_LATE("Выполнено не в срок"),
    NOT_COMPLETED("Не выполнено");

    private final String description;

    TaskResolution(String description) {
        this.description = description;
    }

    public String getDescription() {
        return description;
    }
}

