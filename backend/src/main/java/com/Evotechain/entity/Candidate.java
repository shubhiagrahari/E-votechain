package com.Evotechain.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "candidates")
public class Candidate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "election_id", nullable = false)
    private Election election;

    @Column(nullable = false)
    private String name;

    private String partyOrDept;

    @Column(length = 500)
    private String manifesto;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Election getElection() { return election; }
    public void setElection(Election election) { this.election = election; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getPartyOrDept() { return partyOrDept; }
    public void setPartyOrDept(String partyOrDept) { this.partyOrDept = partyOrDept; }

    public String getManifesto() { return manifesto; }
    public void setManifesto(String manifesto) { this.manifesto = manifesto; }
}
