-- ============================================
-- AI Health Chatbot - Database Schema
-- DBMS Lab Project
-- ============================================

CREATE DATABASE IF NOT EXISTS healthbot_db;
USE healthbot_db;

-- ============================================
-- TABLE 1: Users
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    user_id     INT AUTO_INCREMENT PRIMARY KEY,
    username    VARCHAR(50)  NOT NULL UNIQUE,
    email       VARCHAR(100) NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL,          -- stores hashed password
    created_at  DATETIME     DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABLE 2: Diseases
-- ============================================
CREATE TABLE IF NOT EXISTS diseases (
    disease_id   INT AUTO_INCREMENT PRIMARY KEY,
    name         VARCHAR(100) NOT NULL UNIQUE,
    description  TEXT         NOT NULL,
    symptoms     TEXT         NOT NULL,         -- comma-separated
    precautions  TEXT         NOT NULL,
    severity     ENUM('low', 'moderate', 'high') DEFAULT 'moderate'
);

-- ============================================
-- TABLE 3: Keywords (links keywords to diseases)
-- ============================================
CREATE TABLE IF NOT EXISTS keywords (
    keyword_id  INT AUTO_INCREMENT PRIMARY KEY,
    keyword     VARCHAR(50)  NOT NULL,
    disease_id  INT          NOT NULL,
    FOREIGN KEY (disease_id) REFERENCES diseases(disease_id) ON DELETE CASCADE
);

-- ============================================
-- TABLE 4: Chat History
-- ============================================
CREATE TABLE IF NOT EXISTS chat_history (
    chat_id     INT AUTO_INCREMENT PRIMARY KEY,
    user_id     INT          NOT NULL,
    user_msg    TEXT         NOT NULL,
    bot_reply   TEXT         NOT NULL,
    timestamp   DATETIME     DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- ============================================
-- SEED DATA: Diseases
-- ============================================
INSERT INTO diseases (name, description, symptoms, precautions, severity) VALUES
('Common Cold',
 'A viral infection of your nose and throat (upper respiratory tract).',
 'runny nose, sneezing, sore throat, cough, congestion, mild fever, headache',
 'Rest well, stay hydrated, wash hands frequently, avoid contact with sick people',
 'low'),

('Influenza',
 'A contagious respiratory illness caused by influenza viruses.',
 'fever, chills, muscle aches, cough, congestion, runny nose, headache, fatigue',
 'Get vaccinated annually, wash hands, avoid touching face, stay home when sick',
 'moderate'),

('Dengue Fever',
 'A mosquito-borne viral infection causing severe flu-like illness.',
 'high fever, severe headache, pain behind eyes, joint pain, muscle pain, rash, nausea',
 'Use mosquito repellent, wear full-sleeve clothing, remove stagnant water, use mosquito nets',
 'high'),

('Malaria',
 'A disease caused by a plasmodium parasite transmitted by infected mosquitoes.',
 'fever, chills, sweating, headache, nausea, vomiting, muscle pain, fatigue',
 'Use mosquito nets, take antimalarial medication, wear protective clothing, use repellent',
 'high'),

('Typhoid',
 'A bacterial infection that can spread throughout the body affecting organs.',
 'sustained fever, weakness, stomach pain, headache, loss of appetite, diarrhea',
 'Drink safe water, eat properly cooked food, get vaccinated, maintain hygiene',
 'moderate'),

('COVID-19',
 'A contagious disease caused by the SARS-CoV-2 virus.',
 'fever, dry cough, tiredness, loss of taste, loss of smell, sore throat, headache, body aches',
 'Get vaccinated, wear mask, maintain social distancing, wash hands regularly, ventilate rooms',
 'high'),

('Diabetes',
 'A chronic disease that occurs when the pancreas does not produce enough insulin.',
 'frequent urination, excessive thirst, unexplained weight loss, fatigue, blurred vision, slow healing',
 'Maintain healthy diet, exercise regularly, monitor blood sugar, avoid sugary foods, regular checkups',
 'moderate'),

('Hypertension',
 'A condition in which blood pressure in the arteries is persistently elevated.',
 'headache, shortness of breath, nosebleeds, chest pain, dizziness, blurred vision',
 'Reduce salt intake, exercise regularly, avoid smoking, limit alcohol, manage stress, regular checkups',
 'moderate'),

('Asthma',
 'A condition in which airways narrow, swell and produce extra mucus.',
 'shortness of breath, chest tightness, wheezing, coughing, difficulty breathing',
 'Avoid triggers, use prescribed inhalers, monitor breathing, avoid smoke and dust, keep environment clean',
 'moderate'),

('Chickenpox',
 'A highly contagious viral infection causing an itchy blister-like rash.',
 'itchy rash, blisters, fever, tiredness, headache, loss of appetite',
 'Get vaccinated, avoid contact with infected people, do not scratch blisters, stay home to avoid spread',
 'low');

-- ============================================
-- SEED DATA: Keywords
-- ============================================
-- Common Cold
INSERT INTO keywords (keyword, disease_id) SELECT 'runny nose', disease_id FROM diseases WHERE name='Common Cold';
INSERT INTO keywords (keyword, disease_id) SELECT 'sneezing', disease_id FROM diseases WHERE name='Common Cold';
INSERT INTO keywords (keyword, disease_id) SELECT 'cold', disease_id FROM diseases WHERE name='Common Cold';
INSERT INTO keywords (keyword, disease_id) SELECT 'sore throat', disease_id FROM diseases WHERE name='Common Cold';

-- Influenza
INSERT INTO keywords (keyword, disease_id) SELECT 'flu', disease_id FROM diseases WHERE name='Influenza';
INSERT INTO keywords (keyword, disease_id) SELECT 'influenza', disease_id FROM diseases WHERE name='Influenza';
INSERT INTO keywords (keyword, disease_id) SELECT 'body ache', disease_id FROM diseases WHERE name='Influenza';
INSERT INTO keywords (keyword, disease_id) SELECT 'chills', disease_id FROM diseases WHERE name='Influenza';

-- Dengue
INSERT INTO keywords (keyword, disease_id) SELECT 'dengue', disease_id FROM diseases WHERE name='Dengue Fever';
INSERT INTO keywords (keyword, disease_id) SELECT 'mosquito bite', disease_id FROM diseases WHERE name='Dengue Fever';
INSERT INTO keywords (keyword, disease_id) SELECT 'joint pain', disease_id FROM diseases WHERE name='Dengue Fever';
INSERT INTO keywords (keyword, disease_id) SELECT 'rash', disease_id FROM diseases WHERE name='Dengue Fever';

-- Malaria
INSERT INTO keywords (keyword, disease_id) SELECT 'malaria', disease_id FROM diseases WHERE name='Malaria';
INSERT INTO keywords (keyword, disease_id) SELECT 'shivering', disease_id FROM diseases WHERE name='Malaria';

-- Typhoid
INSERT INTO keywords (keyword, disease_id) SELECT 'typhoid', disease_id FROM diseases WHERE name='Typhoid';
INSERT INTO keywords (keyword, disease_id) SELECT 'stomach pain', disease_id FROM diseases WHERE name='Typhoid';

-- COVID-19
INSERT INTO keywords (keyword, disease_id) SELECT 'covid', disease_id FROM diseases WHERE name='COVID-19';
INSERT INTO keywords (keyword, disease_id) SELECT 'coronavirus', disease_id FROM diseases WHERE name='COVID-19';
INSERT INTO keywords (keyword, disease_id) SELECT 'loss of smell', disease_id FROM diseases WHERE name='COVID-19';
INSERT INTO keywords (keyword, disease_id) SELECT 'loss of taste', disease_id FROM diseases WHERE name='COVID-19';

-- Diabetes
INSERT INTO keywords (keyword, disease_id) SELECT 'diabetes', disease_id FROM diseases WHERE name='Diabetes';
INSERT INTO keywords (keyword, disease_id) SELECT 'frequent urination', disease_id FROM diseases WHERE name='Diabetes';
INSERT INTO keywords (keyword, disease_id) SELECT 'blood sugar', disease_id FROM diseases WHERE name='Diabetes';

-- Hypertension
INSERT INTO keywords (keyword, disease_id) SELECT 'hypertension', disease_id FROM diseases WHERE name='Hypertension';
INSERT INTO keywords (keyword, disease_id) SELECT 'high blood pressure', disease_id FROM diseases WHERE name='Hypertension';
INSERT INTO keywords (keyword, disease_id) SELECT 'blood pressure', disease_id FROM diseases WHERE name='Hypertension';

-- Asthma
INSERT INTO keywords (keyword, disease_id) SELECT 'asthma', disease_id FROM diseases WHERE name='Asthma';
INSERT INTO keywords (keyword, disease_id) SELECT 'wheezing', disease_id FROM diseases WHERE name='Asthma';
INSERT INTO keywords (keyword, disease_id) SELECT 'inhaler', disease_id FROM diseases WHERE name='Asthma';

-- Chickenpox
INSERT INTO keywords (keyword, disease_id) SELECT 'chickenpox', disease_id FROM diseases WHERE name='Chickenpox';
INSERT INTO keywords (keyword, disease_id) SELECT 'blisters', disease_id FROM diseases WHERE name='Chickenpox';
INSERT INTO keywords (keyword, disease_id) SELECT 'itchy', disease_id FROM diseases WHERE name='Chickenpox';