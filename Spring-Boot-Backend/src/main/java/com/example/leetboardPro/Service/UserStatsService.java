package com.example.leetboardPro.Service;
import com.example.leetboardPro.DTO.UserStatsDTO;
import com.example.leetboardPro.Mapper.UserStatsMapper;
import com.example.leetboardPro.Model.UserStats;
import com.example.leetboardPro.Model.Users;
import com.example.leetboardPro.Repository.UserRepo;
import com.example.leetboardPro.Repository.UserStatsRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

import static com.example.leetboardPro.Mapper.UserStatsMapper.toUserStatsDto;

@Service
public class UserStatsService {
    @Autowired
    private UserStatsRepository userStatsRepository;

    @Autowired
    private UserRepo userRepo;
    public List<UserStatsDTO> getAllStats(){
        return userStatsRepository.findAll()
                .stream()
                .map(stats -> new UserStatsDTO(
                        stats.getLeetcodeUsername(),
                        stats.getUser(),
                        stats.getTotalCount(),
                        stats.getEasyCount(),
                        stats.getMediumCount(),
                        stats.getHardCount(),
                        stats.getLastSync()
                ))
                .toList();
    }

    public UserStatsDTO getUserStats(Long id) {
        return userStatsRepository.findByUserId(id)
                .map(UserStatsMapper::toUserStatsDto)
                .orElse(null);
    }

    public List<UserStatsDTO> getLeaderBoard() {
        return userStatsRepository.findAllByOrderByTotalCountDescHardCountDescMediumCountDescEasyCountDesc()
                .stream()
                .map(UserStatsMapper::toUserStatsDto)
                .toList();
    }

    public UserStatsDTO updateSemester(Users currentUser, Integer semester) {
        Users user = userRepo.findById(currentUser.getId()).orElse(null);
        if (user == null) {
            return null;
        }
        user.setSemester(semester);
        userRepo.save(user);
        return getUserStats(user.getId());
    }

    public UserStatsDTO updateCourse(Users currentUser, String course) {
        Users user = userRepo.findById(currentUser.getId()).orElse(null);
        if (user == null) {
            return null;
        }
        user.setCourse(course.trim());
        userRepo.save(user);
        return getUserStats(user.getId());
    }
}
