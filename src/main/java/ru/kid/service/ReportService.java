package ru.kid.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import ru.kid.model.Task;
import ru.kid.model.TaskResolution;
import ru.kid.model.TaskStatus;
import ru.kid.model.User;
import ru.kid.repository.TaskRepository;
import ru.kid.repository.UserRepository;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ReportService {
    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private UserRepository userRepository;

    public Map<String, Object> getPerformanceReport() {
        List<User> allUsers = userRepository.findAll();
        Map<String, Object> report = new HashMap<>();
        
        Map<String, Object> userStats = new HashMap<>();
        
        for (User user : allUsers) {
            List<Task> userTasks = taskRepository.findByAssignedUserId(user.getId());
            
            Map<String, Object> stats = new HashMap<>();
            stats.put("totalTasks", userTasks.size());
            
            long completedTasks = userTasks.stream()
                    .filter(t -> t.getStatus() == TaskStatus.CLOSED && 
                               t.getResolution() == TaskResolution.COMPLETED)
                    .count();
            stats.put("completedTasks", completedTasks);
            
            long completedLateTasks = userTasks.stream()
                    .filter(t -> t.getStatus() == TaskStatus.CLOSED && 
                               t.getResolution() == TaskResolution.COMPLETED_LATE)
                    .count();
            stats.put("completedLateTasks", completedLateTasks);
            
            long notCompletedTasks = userTasks.stream()
                    .filter(t -> t.getStatus() == TaskStatus.CLOSED && 
                               t.getResolution() == TaskResolution.NOT_COMPLETED)
                    .count();
            stats.put("notCompletedTasks", notCompletedTasks);
            
            long inProgressTasks = userTasks.stream()
                    .filter(t -> t.getStatus() == TaskStatus.IN_PROGRESS)
                    .count();
            stats.put("inProgressTasks", inProgressTasks);
            
            double completionRate = userTasks.size() > 0 
                    ? (double) completedTasks / userTasks.size() * 100 
                    : 0;
            stats.put("completionRate", completionRate);
            
            stats.put("currentBrs", user.getBrs() != null ? user.getBrs() : 0);
            stats.put("quarterlyMinBrs", user.getQuarterlyMinBrs());
            
            userStats.put(user.getFullName() + " (ID: " + user.getId() + ")", stats);
        }
        
        report.put("userStatistics", userStats);
        report.put("totalUsers", allUsers.size());
        
        return report;
    }
}

