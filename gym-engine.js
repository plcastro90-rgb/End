// assets/js/gym-engine.js
document.addEventListener('DOMContentLoaded', () => {
    const registrationForm = document.getElementById('registration-form');
    const membersList = document.getElementById('members-list');
    const totalMembersCount = document.getElementById('total-members-count');
    const searchInput = document.getElementById('search-member');

    let members = Utils.storage.get('pc_members') || [];

    function saveMembers() {
        Utils.storage.set('pc_members', members);
        renderMembers();
        updateStats();
    }

    function updateStats() {
        totalMembersCount.textContent = members.length;
    }

    function getPlanName(price) {
        if (price === '65') return 'START';
        if (price === '80') return 'PRO';
        if (price === '85') return 'ELITE';
        return 'PERSONAL';
    }

    function renderMembers(filter = '') {
        membersList.innerHTML = '';
        
        const filteredMembers = members.filter(m => 
            m.name.toLowerCase().includes(filter.toLowerCase()) || 
            m.cpf.includes(filter)
        );

        filteredMembers.forEach(member => {
            const tr = document.createElement('tr');
            const statusClass = member.status === 'pago' ? 'status-paid' : 'status-pending';
            
            tr.innerHTML = `
                <td>
                    <div class="member-info">
                        <div class="member-name">${member.name}</div>
                        <div class="member-sub">${member.phone}</div>
                    </div>
                </td>
                <td>
                    <div class="plan-tag">${getPlanName(member.plan)}</div>
                    <div class="member-sub">R$ ${member.plan}</div>
                </td>
                <td>${new Date(member.dueDate).toLocaleDateString('pt-BR')}</td>
                <td><span class="status-badge ${statusClass}">${member.status}</span></td>
                <td>
                    ${member.status === 'pendente' ? 
                        `<button class="btn-action-small" onclick="GymEngine.payMonthly('${member.id}')">DAR BAIXA</button>` : 
                        `<i data-lucide="check-circle" class="text-success"></i>`
                    }
                    <button class="btn-secondary-small" style="margin-left:5px; padding: 4px 8px;" onclick="GymEngine.deleteMember('${member.id}')">EXCLUIR</button>
                </td>
            `;
            membersList.appendChild(tr);
        });

        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    }

    registrationForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = document.getElementById('member-name').value;
        const cpf = document.getElementById('member-cpf').value;
        const phone = document.getElementById('member-phone').value;
        const plan = document.getElementById('member-plan').value;

        const nextMonth = new Date();
        nextMonth.setMonth(nextMonth.getMonth() + 1);

        const newMember = {
            id: Utils.generateId(),
            name,
            cpf,
            phone,
            plan,
            dueDate: nextMonth.toISOString(),
            status: 'pendente',
            createdAt: new Date().toISOString()
        };

        members.push(newMember);
        saveMembers();
        registrationForm.reset();
        
        // Scroll to admin table to see the new member
        document.getElementById('admin').scrollIntoView({ behavior: 'smooth' });
    });

    searchInput.addEventListener('input', (e) => {
        renderMembers(e.target.value);
    });

    // Expose functions globally for onclick handlers
    window.GymEngine = {
        payMonthly(id) {
            const member = members.find(m => m.id === id);
            if (member) {
                member.status = 'pago';
                saveMembers();
            }
        },
        deleteMember(id) {
            if (confirm('Deseja realmente remover este aluno?')) {
                members = members.filter(m => m.id !== id);
                saveMembers();
            }
        }
    };

    renderMembers();
    updateStats();
});
