package com.Evotechain.repository;

import com.Evotechain.entity.Vote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface VoteRepository extends JpaRepository<Vote, Long> {
    boolean existsByElectionIdAndVoterId(Long electionId, Long voterId);
    long countByElectionId(Long electionId);
    long countByCandidateId(Long candidateId);
    List<Vote> findByVoterId(Long voterId);

    @Query("SELECT v.candidate.id, COUNT(v) FROM Vote v WHERE v.election.id = :electionId GROUP BY v.candidate.id")
    List<Object[]> countVotesByCandidateInElection(@Param("electionId") Long electionId);
}
