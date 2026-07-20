package com.galand.prestavice.user;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;

    public List<UserDTO> findAll() {
        return userMapper.toDTOList(userRepository.findAll());
    }

    public UserDTO findById(Integer id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable avec l'id : " + id));
        return userMapper.toDTO(user);
    }

    public UserDTO update(Integer id, UpdateUserDTO dto) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable avec l'id : " + id));

        if (dto.getFirstname() != null) user.setFirstname(dto.getFirstname());
        if (dto.getLastname() != null)  user.setLastname(dto.getLastname());
        if (dto.getPhone() != null)     user.setPhone(dto.getPhone());
        if (dto.getPicture() != null)   user.setPicture(dto.getPicture());
        if (dto.getQuizPassed() != null) user.setQuizPassed(dto.getQuizPassed());

        User updated = userRepository.save(user);
        log.info("User updated successfully with id: {}", updated.getId());
        return userMapper.toDTO(updated);
    }

    public void delete(Integer id) {
        if (!userRepository.existsById(id)) {
            throw new RuntimeException("Utilisateur introuvable avec l'id : " + id);
        }
        userRepository.deleteById(id);
        log.info("User deleted successfully with id: {}", id);
    }
}
