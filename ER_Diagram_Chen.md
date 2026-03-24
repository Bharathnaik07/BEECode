```mermaid
graph TD
    %% Custom Styles to match the user's example
    %% Green Rectangles for Entities
    classDef entity fill:#8bc34a,stroke:#333,stroke-width:2px,color:black;
    %% Orange Diamonds for Relationships
    classDef relation fill:#ff9800,stroke:#333,stroke-width:2px,color:black,shape:rhombus;
    %% Blue Ovals for Attributes
    classDef attribute fill:#4dd0e1,stroke:#333,stroke-width:1px,color:black,shape:stadium;

    %% 1. ENTITIES
    User[User]:::entity
    Submission[Submission]:::entity
    Problem[Problem]:::entity

    %% 2. RELATIONSHIPS
    %% User makes Submissions (for Playground/General execution)
    Makes{Make}:::relation
    
    %% User Attempts Problems (for specific challenges)
    %% This represents the ProblemAttempt table which links User and Problem
    Attempts{Attempt}:::relation

    %% 3. CONNECTIONS & CARDINALITY
    %% User --(1..N)--> Submission
    User ---|1| Makes
    Makes ---|1..*| Submission

    %% User --(M..N)--> Problem
    User ---|1..*| Attempts
    Attempts ---|1..*| Problem

    %% 4. ATTRIBUTES

    %% --- USER Attributes ---
    User_ID([id]):::attribute --- User
    User_Name([username]):::attribute --- User
    User_Email([email]):::attribute --- User
    User_Pass([password]):::attribute --- User
    User_Points([points]):::attribute --- User

    %% --- SUBMISSION Attributes ---
    Sub_ID([id]):::attribute --- Submission
    Sub_File([filename]):::attribute --- Submission
    Sub_Code([code]):::attribute --- Submission
    Sub_Time([time]):::attribute --- Submission
    Sub_Err([error_msg]):::attribute --- Submission
    Sub_Success([success?]):::attribute --- Submission

    %% --- PROBLEM Attributes ---
    Prob_ID([id]):::attribute --- Problem
    Prob_Title([title]):::attribute --- Problem
    Prob_Diff([difficulty]):::attribute --- Problem
    Prob_Cat([category]):::attribute --- Problem
    Prob_Desc([description]):::attribute --- Problem
    Prob_Pts([points]):::attribute --- Problem

    %% --- ATTEMPT Attributes (on the Relationship) ---
    %% These attributes belong to the act of Attempting (the ProblemAttempt model)
    Att_Solved([is_solved]):::attribute --- Attempts
    Att_Score([score_earned]):::attribute --- Attempts
    Att_Code([code]):::attribute --- Attempts
    Att_ExecTime([exec_time]):::attribute --- Attempts
```
