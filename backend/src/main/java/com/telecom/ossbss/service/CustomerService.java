package com.telecom.ossbss.service;

import com.telecom.ossbss.dto.CustomerDto;
import com.telecom.ossbss.entity.Customer;
import com.telecom.ossbss.exception.ResourceNotFoundException;
import com.telecom.ossbss.repository.CustomerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class CustomerService {

    private final CustomerRepository customerRepository;

    public CustomerService(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    public List<Customer> getAllCustomers() {
        return customerRepository.findAll();
    }

    public Customer getCustomerById(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + id));
    }

    public Customer createCustomer(CustomerDto dto) {
        if (customerRepository.existsByEmail(dto.getEmail())) {
            throw new IllegalArgumentException("Customer email already registered: " + dto.getEmail());
        }

        String customerCode = "CUST-" + (1000 + customerRepository.count() + 1);
        Customer customer = new Customer(
                customerCode,
                dto.getFirstName(),
                dto.getLastName(),
                dto.getEmail(),
                dto.getPhone(),
                dto.getAddress(),
                dto.getCity(),
                dto.getPostalCode(),
                dto.getCustomerType() != null ? dto.getCustomerType() : "RESIDENTIAL",
                "ACTIVE"
        );
        return customerRepository.save(customer);
    }

    public Customer updateCustomer(Long id, CustomerDto dto) {
        Customer customer = getCustomerById(id);
        customer.setFirstName(dto.getFirstName());
        customer.setLastName(dto.getLastName());
        customer.setPhone(dto.getPhone());
        customer.setAddress(dto.getAddress());
        customer.setCity(dto.getCity());
        customer.setPostalCode(dto.getPostalCode());
        if (dto.getCustomerType() != null) customer.setCustomerType(dto.getCustomerType());
        if (dto.getStatus() != null) customer.setStatus(dto.getStatus());
        return customerRepository.save(customer);
    }

    public void deleteCustomer(Long id) {
        Customer customer = getCustomerById(id);
        customer.setStatus("TERMINATED");
        customerRepository.save(customer);
    }
}
